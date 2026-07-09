# backend-project-typescript-zod-jest

## Architecture Backend

Ce projet suit une architecture en couches. Chaque ressource (ex: `User`, `Product`, `Order`, ...) suit systématiquement la même structure, répartie dans 5 fichiers :

```
src/
├── model/
│   └── <resource>.model.ts       # Schéma Mongoose (structure des données en base)
├── schema/
│   └── <resource>.schema.ts      # Schéma Zod (validation des requêtes HTTP)
├── service/
│   └── <resource>.service.ts     # Logique d'accès aux données (CRUD)
├── controller/
│   └── <resource>.controller.ts  # Logique HTTP (req/res)
└── routes/
    └── <resource>.routes.ts      # Déclaration des routes Express
```

Le flux d'une requête traverse toujours ces couches dans le même ordre :

```
Requête HTTP
   │
   ▼
Route ────────► Middleware de validation (Zod Schema)
   │
   ▼
Controller ───► extrait req.body / req.params / res.locals.user
   │
   ▼
Service ──────► exécute les opérations Mongoose (create, find, update, delete)
   │
   ▼
Model ────────► persiste / lit les données en base MongoDB
```

---

### 1. Model (Mongoose)

Le model définit la **structure des données en base** : champs, types, contraintes (`required`, `unique`, `default`, etc.) ainsi que l'interface TypeScript associée, utilisée dans tout le reste du code.

```typescript
// src/model/<resource>.model.ts
import mongoose from "mongoose";

export interface ResourceDocument extends mongoose.Document {
  // champs propres à la ressource
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    // ... autres champs
  },
  { timestamps: true },
);

const ResourceModel = mongoose.model<ResourceDocument>(
  "Resource",
  resourceSchema,
);

export default ResourceModel;
```

**Règles :**

- Toujours exporter une interface `<Resource>Document` en plus du modèle.
- `timestamps: true` est utilisé par défaut pour avoir `createdAt` / `updatedAt`.
- Les identifiants publics (si besoin) sont générés via `nanoid` plutôt que d'exposer le `_id` Mongo.

---

### 2. Schema (Zod)

Le schéma Zod définit la **validation des données entrantes** (`body`, `params`, `query`) au niveau HTTP, indépendamment du model Mongoose. C'est la première ligne de défense avant que les données n'atteignent le service.

```typescript
// src/schema/<resource>.schema.ts
import { object, string, TypeOf } from "zod";

export const payload = {
  title: string({ error: "Title is required" }),
  // ... autres champs communs create/update
};

export const params = {
  resourceId: string({ error: "Resource ID is required" }),
};

export const CreateResourceSchema = object({
  body: object({ ...payload }),
});

export const UpdateResourceSchema = object({
  params: object({ ...params }),
  body: object({ ...payload }),
});

export const GetResourceSchema = object({
  params: object({ ...params }),
});

export const DeleteResourceSchema = object({
  params: object({ ...params }),
});

export type CreateResourceBody = TypeOf<typeof CreateResourceSchema>["body"];
export type UpdateResourceParams = TypeOf<
  typeof UpdateResourceSchema
>["params"];
export type UpdateResourceBody = TypeOf<typeof UpdateResourceSchema>["body"];
export type GetResourceParams = TypeOf<typeof GetResourceSchema>["params"];
export type DeleteResourceParams = TypeOf<
  typeof DeleteResourceSchema
>["params"];
```

**Règles :**

- `payload` regroupe les champs communs (create/update) pour éviter la duplication.
- Un schéma par action (`Create`, `Update`, `Get`, `Delete`), chacun mappé à une route.
- Les types TypeScript sont **déduits** des schémas Zod via `TypeOf<...>`, jamais réécrits à la main.
- La validation est branchée via un middleware générique (ex: `validateResource(schema)`) utilisé dans les routes.

---

### 3. Service

Le service contient **toute la logique d'accès aux données** (Mongoose). Il ne connaît rien d'Express (pas de `req`/`res`), ce qui le rend testable indépendamment du HTTP.

```typescript
// src/service/<resource>.service.ts
import { QueryFilter, UpdateQuery } from "mongoose";
import ResourceModel, { ResourceDocument } from "../model/<resource>.model";
import { DocumentDefinition } from "../utils/types.util";

export async function createResource(
  data: DocumentDefinition<Omit<ResourceDocument, "createdAt" | "updatedAt">>,
) {
  return await ResourceModel.create(data);
}

export async function findResource(
  query: QueryFilter<ResourceDocument>,
  options: object = { lean: true },
) {
  return await ResourceModel.findOne(query, {}, options);
}

export async function findAndUpdateResource(
  query: QueryFilter<ResourceDocument>,
  update: UpdateQuery<ResourceDocument>,
  options: object = { lean: true },
) {
  return await ResourceModel.findOneAndUpdate(query, update, options);
}

export async function deleteResource(query: QueryFilter<ResourceDocument>) {
  return await ResourceModel.deleteOne(query);
}
```

**Règles :**

- Une fonction par opération CRUD, chacune prenant un `query`/`update`/`data` générique (jamais de logique HTTP).
- Toujours retourner directement la promesse Mongoose (pas de traitement métier ici, sauf logique pure liée aux données).

---

### 4. Controller

Le controller fait le lien entre HTTP et service : il extrait les données de la requête, appelle le service, gère les codes de statut et les erreurs (404, 403, etc.).

```typescript
// src/controller/<resource>.controller.ts
import { Request, Response } from "express";
import {
  createResource,
  deleteResource,
  findAndUpdateResource,
  findResource,
} from "../service/<resource>.service";
import {
  CreateResourceBody,
  DeleteResourceParams,
  GetResourceParams,
  UpdateResourceBody,
  UpdateResourceParams,
} from "../schema/<resource>.schema";

export async function createResourceHandler(
  req: Request<
    Record<string, never>,
    Record<string, never>,
    CreateResourceBody
  >,
  res: Response,
) {
  const userId = res.locals.user._id;
  const resource = await createResource({ ...req.body, user: userId });
  return res.status(201).json(resource);
}

export async function getResourceHandler(
  req: Request<GetResourceParams>,
  res: Response,
) {
  const resource = await findResource({ resourceId: req.params.resourceId });

  if (!resource) return res.sendStatus(404);

  return res.send(resource);
}

export async function updateResourceHandler(
  req: Request<UpdateResourceParams, Record<string, never>, UpdateResourceBody>,
  res: Response,
) {
  const userId = res.locals.user._id;
  const resource = await findResource({ resourceId: req.params.resourceId });

  if (!resource) return res.sendStatus(404);
  if (resource.user.toString() !== userId) return res.sendStatus(403);

  const updated = await findAndUpdateResource(
    { resourceId: req.params.resourceId },
    req.body,
    { new: true },
  );

  return res.send(updated);
}

export async function deleteResourceHandler(
  req: Request<DeleteResourceParams>,
  res: Response,
) {
  const userId = res.locals.user._id;
  const resource = await findResource({ resourceId: req.params.resourceId });

  if (!resource) return res.sendStatus(404);
  if (resource.user.toString() !== userId) return res.sendStatus(403);

  await deleteResource({ resourceId: req.params.resourceId });

  return res.sendStatus(200);
}
```

**Règles :**

- Toujours vérifier l'existence de la ressource (404) avant toute autre opération.
- Vérifier la propriété/permission (403) si la ressource est liée à un utilisateur.
- Aucune logique métier complexe ici : uniquement orchestration HTTP + appels au service.

---

### 5. Routes

Les routes déclarent les endpoints Express, branchent le middleware de validation Zod, puis le controller.

```typescript
// src/routes/<resource>.routes.ts
import { Router } from "express";
import validateResource from "../middleware/validateResource";
import requireUser from "../middleware/requireUser";
import {
  CreateResourceSchema,
  UpdateResourceSchema,
  GetResourceSchema,
  DeleteResourceSchema,
} from "../schema/<resource>.schema";
import {
  createResourceHandler,
  getResourceHandler,
  updateResourceHandler,
  deleteResourceHandler,
} from "../controller/<resource>.controller";

const router = Router();

router.post(
  "/api/resources",
  [requireUser, validateResource(CreateResourceSchema)],
  createResourceHandler,
);

router.get(
  "/api/resources/:resourceId",
  validateResource(GetResourceSchema),
  getResourceHandler,
);

router.put(
  "/api/resources/:resourceId",
  [requireUser, validateResource(UpdateResourceSchema)],
  updateResourceHandler,
);

router.delete(
  "/api/resources/:resourceId",
  [requireUser, validateResource(DeleteResourceSchema)],
  deleteResourceHandler,
);

export default router;
```

---

### Convention pour ajouter une nouvelle ressource

Pour ajouter une nouvelle ressource `Foo` :

1. `src/model/foo.model.ts` → définir le schéma Mongoose + `FooDocument`.
2. `src/schema/foo.schema.ts` → définir les schémas Zod (`CreateFooSchema`, `UpdateFooSchema`, ...) + types déduits.
3. `src/service/foo.service.ts` → implémenter `createFoo`, `findFoo`, `findAndUpdateFoo`, `deleteFoo`.
4. `src/controller/foo.controller.ts` → implémenter les handlers Express.
5. `src/routes/foo.routes.ts` → déclarer les routes, brancher validation + controller.
6. Monter le router dans `src/routes/index.ts` (ou équivalent).

Cette convention garantit une cohérence entre toutes les ressources du projet et facilite l'onboarding.
