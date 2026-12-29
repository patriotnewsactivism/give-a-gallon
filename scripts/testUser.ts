function testPassword(): string {
  const password = process.env.TEST_USER_PASSWORD;
  if (!password) {
    throw new Error("TEST_USER_PASSWORD is not set");
  }
  return password;
}

export const TEST_USER = {
  email: "agent-9c1e22cf@test.local",
  get password() {
    return testPassword();
  },
  name: "Test Agent",
};
