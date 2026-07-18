from fastapi import APIRouter, HTTPException, status

from app.api.deps import CurrentAuth, DbSession
from app.core.security import create_access_token
from app.models.revoked_token import RevokedToken
from app.schemas.auth import LoginRequest, MessageResponse, TokenResponse
from app.schemas.user import UserCreate
from app.services.users import authenticate_user, conflicting_user, create_user


router = APIRouter()


def token_response(user) -> TokenResponse:
    token, _, _ = create_access_token(str(user.id))
    return TokenResponse(access_token=token, user=user)


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: DbSession) -> TokenResponse:
    if conflicting_user(db, payload.username, str(payload.email)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Username or email already exists")
    return token_response(create_user(db, payload))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: DbSession) -> TokenResponse:
    user = authenticate_user(db, payload.username, payload.password)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username/email or password")
    return token_response(user)


@router.post("/logout", response_model=MessageResponse)
def logout(auth: CurrentAuth, db: DbSession) -> MessageResponse:
    db.add(RevokedToken(jti=auth.jti, expires_at=auth.expires_at))
    db.commit()
    return MessageResponse(message="Logged out successfully")

