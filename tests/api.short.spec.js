const { test, expect } = require("@playwright/test");
const { userDataSchema } = require("../schema/get-user-data.schema");
const { createUserSchema } = require("../schema/create-user.schema");
const { updateUserSchema } = require("../schema/update-user.schema");

const Ajv = require("ajv");
const ajv = new Ajv();

// Compile JSON Schemas once
const validateUserData = ajv.compile(userDataSchema);
const validateCreateUser = ajv.compile(createUserSchema);
const validateUpdateUser = ajv.compile(updateUserSchema);

// Helpers to avoid repetition
async function requestJson(request, method, url, data) {
  const response = await request[method](url, data ? { data } : undefined);
  const status = response.status();
  let body = null;
  try {
    body = await response.json();
  } catch (_) {
    // no-op (e.g., 204 No Content)
  }
  return { response, status, body };
}

function expectSchema(validateFn, body) {
  const ok = validateFn(body);
  if (!ok) {
    // eslint-disable-next-line no-console
    console.log("Schema errors:", validateFn.errors);
  }
  expect(ok).toBe(true);
}

const baseURL = "https://reqres.in";

test.describe("GET", () => {
  test("Get user data", async ({ request }) => {
    const { status, body } = await requestJson(request, "get", `${baseURL}/api/users/2`);
    expect(status).toBe(200);
    expect(body).toHaveProperty("data");
    expectSchema(validateUserData, body);
  });
});

test.describe("GET", () => {
  test("Get single user not found", async ({ request }) => {
    const { status } = await requestJson(request, "get", `${baseURL}/api/users/23`);
    expect(status).toBe(404);
  });
});

test.describe("POST", () => {
  test("Create user data", async ({ request }) => {
    const user = {
      name: "morpheus",
      job: "leader",
    };
    const { status, body } = await requestJson(request, "post", `${baseURL}/api/users`, user);
    expect(status).toBe(201);

    // schema check
    expectSchema(validateCreateUser, body);
    // value check
    expect(body).toEqual(expect.objectContaining(user));
  });
});

// Parameterized invalid POST payloads (skipped by default for reqres.in which doesn't validate inputs)
test.describe.skip("POST invalid payloads", () => {
  const cases = [
    { title: "Missing name", payload: { job: "leader" } },
    { title: "Missing job", payload: { name: "morpheus" } },
    { title: "Input number name", payload: { name: 123, job: "leader" } },
    { title: "Input number job", payload: { name: "morpheus", job: 123 } },
    { title: "Input number name and job", payload: { name: 123, job: 456 } },
    { title: "Empty Request Body", payload: undefined },
  ];

  cases.forEach(({ title, payload }) => {
    test(title, async ({ request }) => {
      const { status, body } = await requestJson(request, "post", `${baseURL}/api/users`, payload);
      expect(status).toBe(400);
      expect(body).toHaveProperty("error");
    });
  });
});

//Update user
test.describe("PUT", () => {
  test("Update user data", async ({ request }) => {
    const user = {
      name: "morpheus",
      job: "zion resident",
    };

    const { status, body } = await requestJson(request, "put", `${baseURL}/api/users/2`, user);
    //status check
    expect(status).toBe(200);
    //schema check
    expectSchema(validateUpdateUser, body);
    //value check
    expect(body).toEqual(expect.objectContaining(user));
  });
});

//Partial update user
test.describe("PATCH", () => {
  test("Update user data", async ({ request }) => {
    const user = {
      name: "morpheus",
      job: "zion resident",
    };

    const { status, body } = await requestJson(request, "patch", `${baseURL}/api/users/2`, user);
    //status check
    expect(status).toBe(200);
    //schema check
    expectSchema(validateUpdateUser, body);
    //value check
    expect(body).toEqual(expect.objectContaining(user));
  });
});

//Delete user
test.describe("DELETE", () => {
  test("Delete user data", async ({ request }) => {
    const { status } = await requestJson(request, "delete", `${baseURL}/api/users/2`);
    //status check
    expect(status).toBe(204);
  });
});
