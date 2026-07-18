from fastapi import APIRouter, HTTPException, Query, Response, status
from sqlalchemy import select

from app.api.deps import CurrentAuth, DbSession
from app.models.user import User
from app.schemas.user import UserRead, UserUpdate
from app.services.users import conflicting_user, update_user


router = APIRouter()


@router.get("", response_model=list[UserRead])
def list_users(
    auth: CurrentAuth,
    db: DbSession,
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
) -> list[User]:
    del auth
    return list(db.scalars(select(User).order_by(User.id).offset(offset).limit(limit)))


@router.get("/me", response_model=UserRead)
def read_current_user(auth: CurrentAuth) -> User:
    return auth.user


@router.get("/{user_id}", response_model=UserRead)
def read_user(user_id: int, auth: CurrentAuth, db: DbSession) -> User:
    del auth
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user


@router.patch("/{user_id}", response_model=UserRead)
def patch_user(user_id: int, payload: UserUpdate, auth: CurrentAuth, db: DbSession) -> User:
    if auth.user.id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You may only update your own account")
    username = payload.username or auth.user.username
    email = str(payload.email or auth.user.email)
    if conflicting_user(db, username, email, exclude_id=user_id):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Username or email already exists")
    return update_user(db, auth.user, payload)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int, auth: CurrentAuth, db: DbSession) -> Response:
    if auth.user.id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You may only delete your own account")
    db.delete(auth.user)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
