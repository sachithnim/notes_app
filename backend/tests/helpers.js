const request = require("supertest");
const app = require("../src/app");

const PASSWORD = "secret123";

// The "token=..." part of the login cookie in a response, ready to send back
// with .set('Cookie', ...). Undefined when the response sets no token cookie.
function loginCookie(res) {
  const cookies = res.headers["set-cookie"] || [];
  return cookies.find((c) => c.startsWith("token="))?.split(";")[0];
}

// Signs up a user and returns { cookie, user, res }.
async function signUp(email = "jane@example.com", fullName = "Jane Doe") {
  const res = await request(app)
    .post("/create-account")
    .send({ fullName, email, password: PASSWORD });
  return { cookie: loginCookie(res), user: res.body.user, res };
}

module.exports = { PASSWORD, loginCookie, signUp };
