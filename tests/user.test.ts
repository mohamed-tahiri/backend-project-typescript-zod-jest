import { jest } from "@jest/globals";
import app from "../src/app";
import supertest from "supertest";
import * as UserService from "../src/service/user.service.ts";
import * as SessionService from "../src/service/session.service.ts";
import mongoose from "mongoose";
import { createUserSessionHandler } from "../src/controller/session.controller.ts";

const userId = new mongoose.Types.ObjectId().toString();

const userPayload = {
  _id: userId,
  email: "test@test.fr",
  name: "Jane Doe",
};

const sessionPayload = {
  _id: new mongoose.Types.ObjectId().toString(),
  user: userId,
  valud: true,
  userAgent: "PostmanRuntime/7.28.4",
  createdAt: new Date(),
  updatedAt: new Date(),
  __v: 0,
};

const userInput = {
  email: "test@test.fr",
  name: "Jane Doe",
  password: "Password123",
  passwordConfirmation: "Password123",
};

describe("user", () => {
  describe("user registration", () => {
    describe("given the username and password", () => {
      it("should return a user payload", async () => {
        const createUserServiceMock = jest
          .spyOn(UserService, "createUser")
          .mockReturnValueOnce(userPayload);

        const { statusCode, body } = await supertest(app)
          .post("/api/users")
          .send(userInput);

        expect(statusCode).toBe(201);

        expect(body).toEqual(userPayload);

        expect(createUserServiceMock).toHaveBeenCalledWith(userInput);
      });
    });

    describe("given the password do not match", () => {
      it("should return a 400", async () => {
        const createUserServiceMock = jest
          .spyOn(UserService, "createUser")
          .mockReturnValueOnce(userPayload);

        const { statusCode } = await supertest(app)
          .post("/api/users")
          .send({ ...userInput, passwordConfirmation: "test" });

        expect(statusCode).toBe(400);

        expect(createUserServiceMock).not.toHaveBeenCalled();
      });
    });

    describe("given the user service throws", () => {
      it("should return a 409 error", async () => {
        const createUserServiceMock = jest
          .spyOn(UserService, "createUser")
          .mockRejectedValue("oh no :(");

        const { statusCode } = await supertest(app)
          .post("/api/users")
          .send(userInput);

        expect(statusCode).toBe(409);

        expect(createUserServiceMock).toHaveBeenCalled();
      });
    });
  });

  describe("create user session", () => {
    describe("given the username and password are valid", () => {
      it("should return a signed accessToken & refreshToken", async () => {
        jest
          .spyOn(UserService, "validatePassword")
          .mockReturnValue(userPayload);

        jest
          .spyOn(SessionService, "createSession")
          .mockReturnValue(sessionPayload);

        const req = {
          get: () => {
            return "a user agent";
          },
          body: {
            email: "test@test.fr",
            password: "Password123",
          },
        };

        const send = jest.fn();

        const res = {
          send,
        };

        await createUserSessionHandler(req, res);

        expect(send).toHaveBeenCalledWith({
          accessToken: expect.any(String),
          refreshToken: expect.any(String),
        });
      });
    });
  });
});
