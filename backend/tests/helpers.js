const request = require("supertest");
const app = require("../src/app");

const PASSWORD = "secret123";

// Undefined when the response sets no token cookie.
function loginCookie(res) {
  const cookies = res.headers["set-cookie"] || [];
  return cookies.find((c) => c.startsWith("token="))?.split(";")[0];
}

async function signUp(email = "jane@example.com", fullName = "Jane Doe") {
  const res = await request(app)
    .post("/create-account")
    .send({ fullName, email, password: PASSWORD });
  return { cookie: loginCookie(res), user: res.body.user, res };
}

module.exports = { PASSWORD, loginCookie, signUp };
