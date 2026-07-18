def user_payload() -> dict[str, str]:
    return {"username": "demo_user", "email": "demo@example.com", "password": "Password123!"}


def test_register_login_me_and_logout(client):
    register = client.post("/api/v1/auth/register", json=user_payload())
    assert register.status_code == 201
    token = register.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    me = client.get("/api/v1/users/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["username"] == "demo_user"

    logout = client.post("/api/v1/auth/logout", headers=headers)
    assert logout.status_code == 200
    assert client.get("/api/v1/users/me", headers=headers).status_code == 401

    login = client.post(
        "/api/v1/auth/login",
        json={"username": "demo@example.com", "password": "Password123!"},
    )
    assert login.status_code == 200


def test_duplicate_registration_is_rejected(client):
    assert client.post("/api/v1/auth/register", json=user_payload()).status_code == 201
    assert client.post("/api/v1/auth/register", json=user_payload()).status_code == 409


def test_user_can_update_self(client):
    registration = client.post("/api/v1/auth/register", json=user_payload()).json()
    headers = {"Authorization": f"Bearer {registration['access_token']}"}
    user_id = registration["user"]["id"]
    response = client.patch(
        f"/api/v1/users/{user_id}",
        headers=headers,
        json={"username": "renamed_user"},
    )
    assert response.status_code == 200
    assert response.json()["username"] == "renamed_user"

