const BASE_URL = process.env.API_BASE_URL || "http://127.0.0.1:8000";

async function post(endpoint, payload) {
  const response = await fetch(`${BASE_URL}/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return {
    status: response.status,
    contentType: response.headers.get("content-type"),
    body: await response.json()
  };
}

describe("Login.php", () => {
  test("returns the user's details for valid credentials", async () => {
    const response = await post("Login.php", { login: "testuser", password: "testpass" });

    expect(response.status).toBe(200);
    expect(response.contentType).toMatch(/application\/json/);
    expect(response.body).toEqual({
      id: expect.any(Number),
      firstName: "Test",
      lastName: "User",
      error: ""
    });
    expect(response.body.id).toBeGreaterThan(0);
  });

  test("returns id 0 and an error for invalid credentials", async () => {
    const response = await post("Login.php", { login: "testuser", password: "wrongpass" });

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(0);
    expect(response.body.error).toBe("No Records Found");
  });
});

describe("SearchColors.php", () => {
  test("returns a results array of matching colors for the user", async () => {
    const response = await post("SearchColors.php", { search: "e", userId: 1 });

    expect(response.status).toBe(200);
    expect(response.contentType).toMatch(/application\/json/);
    expect(Array.isArray(response.body.results)).toBe(true);
    expect(response.body.results).toEqual(expect.arrayContaining(["Blue", "Red"]));
    expect(response.body.error).toBe("");
  });

  test("only returns colors that belong to the given user", async () => {
    const response = await post("SearchColors.php", { search: "Green", userId: 1 });

    expect(response.body.results).toBeUndefined();
    expect(response.body.error).toBe("No Records Found");
  });

  test("returns an error when nothing matches", async () => {
    const response = await post("SearchColors.php", { search: "NoSuchColor", userId: 1 });

    expect(response.status).toBe(200);
    expect(response.body.error).toBe("No Records Found");
  });
});

describe("AddColor.php", () => {
  test("adds a color that can then be found by SearchColors.php", async () => {
    const colorName = `Purple${Date.now()}`;

    const addResponse = await post("AddColor.php", { color: colorName, userId: 1 });

    expect(addResponse.status).toBe(200);
    expect(addResponse.contentType).toMatch(/application\/json/);
    expect(addResponse.body).toEqual({ error: "" });

    const searchResponse = await post("SearchColors.php", { search: colorName, userId: 1 });

    expect(searchResponse.body.results).toEqual([colorName]);
    expect(searchResponse.body.error).toBe("");
  });
});
