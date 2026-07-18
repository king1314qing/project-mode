from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate


def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.get(User, user_id)


def get_user_by_identity(db: Session, identity: str) -> User | None:
    statement = select(User).where(or_(User.username == identity, User.email == identity.lower()))
    return db.scalar(statement)


def conflicting_user(db: Session, username: str, email: str, exclude_id: int | None = None) -> User | None:
    statement = select(User).where(or_(User.username == username, User.email == email.lower()))
    if exclude_id is not None:
        statement = statement.where(User.id != exclude_id)
    return db.scalar(statement)


def create_user(db: Session, payload: UserCreate) -> User:
    user = User(
        username=payload.username,
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, identity: str, password: str) -> User | None:
    user = get_user_by_identity(db, identity)
    if user is None or not verify_password(password, user.password_hash):
        return None
    return user


def update_user(db: Session, user: User, payload: UserUpdate) -> User:
    values = payload.model_dump(exclude_unset=True, exclude_none=True)
    password = values.pop("password", None)
    if password:
        user.password_hash = hash_password(password)
    if "email" in values:
        values["email"] = values["email"].lower()
    for field, value in values.items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user

