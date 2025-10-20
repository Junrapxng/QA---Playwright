const { test, expect } = require("@playwright/test");
const { userDataSchema } = require("../schema/get-user-data.schema");
const { createUserSchema } = require("../schema/create-user.schema");
const { updateUserSchema } = require("../schema/update-user.schema");

const Ajv = require("ajv");
const ajv = new Ajv();

const baseURL = "https://reqres.in";

test.describe("GET", () => {
  test("Get user data", async ({ request }) => {
    const response = await request.get(`${baseURL}/api/users/2`);
    // console.log(await response.json());
    // expect(response).toBe({test: 'test'})

    // const status = response.status();
    // console.log(status);
    // expect(status).toBe(200);

    // const header = response.headers();
    // console.log(header.server);

    const body = await response.json();
    expect(body).toHaveProperty("data");

    const validate = ajv.compile(userDataSchema);
    expect(validate(body)).toBe(true);
    // console.log(validate(body));
  });
});

test.describe("GET", () => {
  test("Get single user not found", async ({ request }) => {
    const response = await request.get(`${baseURL}/api/users/23`);
    expect(response.status()).toBe(404);
  });
});

test.describe("POST", () => {
  test("Create user data", async ({ request }) => {
    const user = {
      name: "morpheus",
      job: "leader",
    };
    const response = await request.post(`${baseURL}/api/users`, {
      data: user,
    });

    // console.log(await response.json());

    const status = response.status();
    expect(status).toBe(201);

    //schema check
    const body = await response.json();
    const validate = ajv.compile(createUserSchema);
    expect(validate(body)).toBe(true);
    // console.log(validate(body));

    //value check
    expect(body).toEqual(expect.objectContaining(user));
  });
});

//Missing job field
test.describe("POST", () => {
  test("Missing job", async ({ request }) => {
    const user = {
      name: "morpheus",
      job: "",
    };
    const response = await request.post(`${baseURL}/api/users`, {
      data: user,
    });

    const status = response.status();
    expect(status).toBe(400);

    //schema check
    const body = await response.json();
    const validate = ajv.compile(createUserSchema);
    expect(validate(body)).toBe(true);

    //value check
    expect(body).toEqual(expect.objectContaining(user));

    //error message check
    expect(body.error).toContain("Missing name or job");

    // header check
    expect(response.headers()["content-type"]).toContain("application/json");
  });
});

//Missing name field
test.describe("POST", () => {
  test("Missing name", async ({ request }) => {
    const user = {
      name: "",
      job: "leader",
    };
    const response = await request.post(`${baseURL}/api/users`, {
      data: user,
    });

    const status = response.status();
    expect(status).toBe(400);

    //schema check
    const body = await response.json();
    const validate = ajv.compile(createUserSchema);
    expect(validate(body)).toBe(true);

    //value check
    expect(body).toEqual(expect.objectContaining(user));

    //error message check
    expect(body.error).toContain("Missing name or name");

    // header check
    expect(response.headers()["content-type"]).toContain("application/json");
  });
});

//Input number name
test.describe("POST", () => {
  test("Invalid name", async ({ request }) => {
    const user = {
      name: 123,
      job: "leader",
    };
    const response = await request.post(`${baseURL}/api/users`, {
      data: user,
    });

    const status = response.status();
    expect(status).toBe(400);

    //schema check
    const body = await response.json();
    const validate = ajv.compile(createUserSchema);
    expect(validate(body)).toBe(true);

    //value check
    expect(body).toEqual(expect.objectContaining(user));

    //error message check
    expect(body.error).toContain("Name must be a string");

    // header check
    expect(response.headers()["content-type"]).toContain("application/json");
  });
});

//Input number job
test.describe("POST", () => {
  test("Invalid job", async ({ request }) => {
    const user = {
      name: "morpheus",
      job: 123,
    };
    const response = await request.post(`${baseURL}/api/users`, {
      data: user,
    });

    const status = response.status();
    expect(status).toBe(400);

    //schema check
    const body = await response.json();
    const validate = ajv.compile(createUserSchema);
    expect(validate(body)).toBe(true);

    //value check
    expect(body).toEqual(expect.objectContaining(user));

    //error message check
    expect(body.error).toContain("Job must be a string");

    // header check
    expect(response.headers()["content-type"]).toContain("application/json");
  });
});

//Validate type of name and job
test.describe("POST", () => {
  test("Invalid name and job", async ({ request }) => {
    const user = {
      name: 123,
      job: 123,
    };
    const response = await request.post(`${baseURL}/api/users`, {
      data: user,
    });

    const status = response.status();
    expect(status).toBe(400);

    //schema check
    const body = await response.json();
    const validate = ajv.compile(createUserSchema);
    expect(validate(body)).toBe(true);

    //value check
    expect(body).toEqual(expect.objectContaining(user));

    //error message check
    expect(body.error).toContain("Name and job must be a string");

    // header check
    expect(response.headers()["content-type"]).toContain("application/json");
  });
});

//Validating empty name and job
test.describe("POST", () => {
  test("Empty name and job", async ({ request }) => {
    const user = {
      name: "",
      job: "",
    };
    const response = await request.post(`${baseURL}/api/users`, {
      data: user,
    });

    const status = response.status();
    expect(status).toBe(400);

    //schema check
    const body = await response.json();
    const validate = ajv.compile(createUserSchema);
    expect(validate(body)).toBe(true);

    //value check
    expect(body).toEqual(expect.objectContaining(user));

    //error message check
    expect(body.error).toContain("Missing name or job");

    // header check
    expect(response.headers()["content-type"]).toContain("application/json");
  });
});

//Update user
test.describe("PUT", () => {
  test("Update user data", async ({ request }) => {
    const user = {
      name: "morpheus",
      job: "zion resident",
    };

    const response = await request.put(`${baseURL}/api/users/2`, {
      data: user,
    });

    //status check
    const status = response.status();
    expect(status).toBe(200);

    //schema check
    const validate = ajv.compile(updateUserSchema);
    expect(validate(await response.json())).toBe(true);
    console.log(validate(await response.json()));

    //value check
    const body = await response.json();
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

    const response = await request.patch(`${baseURL}/api/users/2`, {
      data: user,
    });
    // console.log(await response.json());

    //status check
    const status = response.status();
    expect(status).toBe(200);

    //schema check
    const validate = ajv.compile(updateUserSchema);
    expect(validate(await response.json())).toBe(true);
    console.log(validate(await response.json()));

    //value check
    const body = await response.json();
    expect(body).toEqual(expect.objectContaining(user));
  });
});

//Delete user
test.describe("DELETE", () => {
  test("Delete user data", async ({ request }) => {
    const response = await request.delete(`${baseURL}/api/users/2`);

    //status check
    const status = response.status();
    expect(status).toBe(204);
  });
});
