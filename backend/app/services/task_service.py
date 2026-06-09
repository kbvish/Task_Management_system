from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.task import Task
from app.models.project import Project
from app.schemas.task import TaskCreate, TaskUpdate


def get_user_project(db: Session, project_id: int, owner_id: int) -> Project:
    project = (
        db.query(Project)
        .filter(Project.id == project_id, Project.owner_id == owner_id)
        .first()
    )
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or not authorized to access",
        )
    return project


def create_task(db: Session, task_data: TaskCreate, owner_id: int) -> Task:
    # Verify project exists and belongs to user
    get_user_project(db, task_data.project_id, owner_id)

    task = Task(
        title=task_data.title,
        description=task_data.description,
        status=task_data.status,
        project_id=task_data.project_id,
    )

    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def get_tasks_by_project(db: Session, project_id: int, owner_id: int) -> list[Task]:
    # Verify project exists and belongs to user
    get_user_project(db, project_id, owner_id)

    return (
        db.query(Task)
        .filter(Task.project_id == project_id)
        .all()
    )


def update_task(db: Session, task_id: int, task_data: TaskUpdate, owner_id: int) -> Task:
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    # Verify task's project belongs to current user
    get_user_project(db, task.project_id, owner_id)

    # Update fields
    if task_data.title is not None:
        task.title = task_data.title
    if task_data.description is not None:
        task.description = task_data.description
    if task_data.status is not None:
        task.status = task_data.status

    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task_id: int, owner_id: int) -> bool:
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    # Verify task's project belongs to current user
    get_user_project(db, task.project_id, owner_id)

    db.delete(task)
    db.commit()
    return True
