"""Generic repository with common CRUD operations."""

from typing import TypeVar, Generic, Type, List, Optional
from sqlalchemy.orm import Session

from app.models.base import Base

T = TypeVar("T", bound=Base)


class GenericRepository(Generic[T]):
    """Base repository providing CRUD operations for any SQLAlchemy model."""

    def __init__(self, model: Type[T], db: Session):
        self.model = model
        self.db = db

    def get_by_id(self, entity_id: str) -> Optional[T]:
        return self.db.query(self.model).filter(self.model.id == entity_id).first()

    def get_all(self, skip: int = 0, limit: int = 20) -> List[T]:
        return self.db.query(self.model).offset(skip).limit(limit).all()

    def count(self) -> int:
        return self.db.query(self.model).count()

    def create(self, entity: T) -> T:
        self.db.add(entity)
        self.db.commit()
        self.db.refresh(entity)
        return entity

    def update(self, entity: T) -> T:
        self.db.commit()
        self.db.refresh(entity)
        return entity

    def delete(self, entity: T) -> None:
        self.db.delete(entity)
        self.db.commit()
