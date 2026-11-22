const fs = require("fs");
const path = require("path");

const source = fs.readFileSync(path.join(__dirname, "../../public/js/code.js"), "utf8");

let requests = [];

class FakeXMLHttpRequest {
  constructor() {
    this.headers = {};
    this.readyState = 0;
    this.status = 0;
    this.responseText = "";
    requests.push(this);
  }

  open(method, url, async) {
    this.method = method;
    this.url = url;
    this.async = async;
  }

  setRequestHeader(name, value) {
    this.headers[name] = value;
  }

  send(body) {
    this.body = body;
  }

  respond(status, data) {
    this.readyState = 4;
    this.status = status;
    this.responseText = JSON.stringify(data);
    this.onreadystatechange.call(this);
  }
}

function loadApp() {
  const exports = `
    return {
      doLogin,
      saveCookie,
      readCookie,
      doLogout,
      addColor,
      searchColor,
      get userId() { return userId; },
      set userId(value) { userId = value; },
      get firstName() { return firstName; },
      set firstName(value) { firstName = value; },
      get lastName() { return lastName; },
      set lastName(value) { lastName = value; }
    };
  `;
  return new Function(`${source}\n${exports}`)();
}

let app;

beforeEach(() => {
  requests = [];
  window.XMLHttpRequest = FakeXMLHttpRequest;
  document.body.innerHTML = "";
  app = loadApp();
});

describe("addColor", () => {
  test("sends the new color and user id to AddColor.php", () => {
    document.body.innerHTML = `
      <input type="text" id="colorText" value="Blue">
      <span id="colorAddResult"></span>
    `;
    app.userId = 3;

    app.addColor();

    expect(requests).toHaveLength(1);
    const xhr = requests[0];
    expect(xhr.method).toBe("POST");
    expect(xhr.url).toMatch(/\/AddColor\.php$/);
    expect(xhr.headers["Content-type"]).toBe("application/json; charset=UTF-8");
    expect(JSON.parse(xhr.body)).toEqual({ color: "Blue", userId: 3 });
  });

  test("shows a confirmation message when the color is added", () => {
    document.body.innerHTML = `
      <input type="text" id="colorText" value="Teal">
      <span id="colorAddResult"></span>
    `;

    app.addColor();
    requests[0].respond(200, { error: "" });

    expect(document.getElementById("colorAddResult").innerHTML).toBe("Color has been added");
  });
});

describe("searchColor", () => {
  test("sends the search text and user id to SearchColors.php", () => {
    document.body.innerHTML = `
      <input type="text" id="searchText" value="bl">
      <span id="colorSearchResult"></span>
      <p id="colorList"></p>
    `;
    app.userId = 5;

    app.searchColor();

    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe("POST");
    expect(requests[0].url).toMatch(/\/SearchColors\.php$/);
    expect(JSON.parse(requests[0].body)).toEqual({ search: "bl", userId: 5 });
  });

  test("lists each returned color on its own line", () => {
    document.body.innerHTML = `
      <input type="text" id="searchText" value="bl">
      <span id="colorSearchResult"></span>
      <p id="colorList"></p>
    `;

    app.searchColor();
    requests[0].respond(200, { results: ["Blue", "Light Blue"], error: "" });

    const list = document.getElementById("colorList");
    expect(document.getElementById("colorSearchResult").innerHTML).toBe("Color(s) has been retrieved");
    expect(list.querySelectorAll("br")).toHaveLength(1);
    expect(list.textContent).toContain("Blue");
    expect(list.textContent).toContain("Light Blue");
  });
});

describe("doLogin", () => {
  test("sends the login and password to Login.php", () => {
    document.body.innerHTML = `
      <input type="text" id="loginName" value="testuser">
      <input type="password" id="loginPassword" value="testpass">
      <span id="loginResult"></span>
    `;

    app.doLogin();

    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe("POST");
    expect(requests[0].url).toMatch(/\/Login\.php$/);
    expect(JSON.parse(requests[0].body)).toEqual({ login: "testuser", password: "testpass" });
  });

  test("shows an error when the credentials are rejected", () => {
    document.body.innerHTML = `
      <input type="text" id="loginName" value="testuser">
      <input type="password" id="loginPassword" value="wrong">
      <span id="loginResult"></span>
    `;

    app.doLogin();
    requests[0].respond(200, { id: 0, firstName: "", lastName: "", error: "No Records Found" });

    expect(document.getElementById("loginResult").innerHTML).toBe("User/Password combination incorrect");
    expect(app.userId).toBe(0);
  });
});

describe("saveCookie and readCookie", () => {
  test("store the logged in user and read it back", () => {
    app.firstName = "Jane";
    app.lastName = "Doe";
    app.userId = 7;

    app.saveCookie();

    app.firstName = "";
    app.lastName = "";
    app.userId = 0;

    app.readCookie();

    expect(app.firstName).toBe("Jane");
    expect(app.lastName).toBe("Doe");
    expect(app.userId).toBe(7);
  });
});
