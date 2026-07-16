import supertest from "supertest";
import app from "../src/app";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { createProduct } from "../src/service/product.service";
import { signJWT } from "../src/utils/jwt.util";

const userId = new mongoose.Types.ObjectId().toString();

const productPayload = {
  user: new mongoose.Types.ObjectId(userId),
  title: "Canon EOS 1500D DSLR CAMERA WITH 18-55MM LENS",
  description:
    "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since 1966, when designers at Letraset and James Mosley, the librarian at St Bride Printing Library in London, took a 1914 Cicero translation and scrambled it to make dummy text for Letraset's Body Type sheets. It has su",
  price: 897.99,
  image: "https://i.imgur.com/QlRphfQ.jpg",
};

const userPayload = {
  _id: userId,
  email: "mhdtahiri01@gmail.com",
  name: "Mohamed TAHIRI",
};

describe("product", () => {
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe("get product route", () => {
    describe("given the product does not exist", () => {
      it("should return a 404", async () => {
        const jwt = signJWT(userPayload);
        const productId = "product124";

        const { statusCode } = await supertest(app)
          .get(`/api/products/${productId}`)
          .set("Authorization", `Bearer ${jwt}`);

        expect(statusCode).toBe(404);
      });
    });

    describe("given the product does exist", () => {
      it("should return a 200 status and the product", async () => {
        const jwt = signJWT(userPayload);
        const product = await createProduct(productPayload);

        const { body, statusCode } = await supertest(app)
          .get(`/api/products/${product.productId}`)
          .set("Authorization", `Bearer ${jwt}`);

        expect(statusCode).toBe(200);

        expect(body.productId).toBe(product.productId);
      });
    });
  });

  describe("create product route", () => {
    describe("given to user is not logged in", () => {
      it("should return a 403", async () => {
        const { statusCode } = await supertest(app).get(`/api/products`);

        expect(statusCode).toBe(403);
      });
    });

    describe("given to user is logged in", () => {
      it("should return a 200 and create the product", async () => {
        const jwt = signJWT(userPayload);

        const { statusCode, body } = await supertest(app)
          .post("/api/products")
          .set("Authorization", `Bearer ${jwt}`)
          .send(productPayload);

        expect(statusCode).toBe(201);
        expect(body).toEqual({
          __v: 0,
          _id: expect.any(String),
          createdAt: expect.any(String),
          description:
            "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since 1966, when designers at Letraset and James Mosley, the librarian at St Bride Printing Library in London, took a 1914 Cicero translation and scrambled it to make dummy text for Letraset's Body Type sheets. It has su",
          image: "https://i.imgur.com/QlRphfQ.jpg",
          price: 897.99,
          productId: expect.any(String),
          title: "Canon EOS 1500D DSLR CAMERA WITH 18-55MM LENS",
          updatedAt: expect.any(String),
          user: expect.any(String),
        });
      });
    });
  });
});
