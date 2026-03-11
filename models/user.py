from sqlalchemy import Table, Column, Integer, String, ForeignKey
from config.db import meta

users = Table(
    "users",
    meta,
    Column("id", Integer, primary_key=True),
    Column("name", String(255)),
    Column("email", String(255), unique=True),
    Column("password", String(255)),
    Column("phone", String(10)),
    Column("role", String(255), default="user")
)

address = Table(
    "address",
    meta,
    Column("id", Integer, primary_key=True),
    Column("user_id", Integer, ForeignKey("users.id")),
    Column("address", String(255)),
    Column("city",String(255)),
    Column("State",String(255))
)

jobs = Table(
    "jobs",
    meta,
    Column("id",Integer,primary_key=True),
    Column("user_id",Integer,ForeignKey("users.id")),
    Column("job_title",String(255)),
    Column("company",String(255)),
    Column("description",String(255))
)

role_table = Table(
    "roles",
    meta,
    Column("id",Integer,primary_key=True),
    Column("role",String(255))
)

permission_table = Table(
    "permissions",
    meta,
    Column("id",Integer,primary_key=True),
    Column("module",String(255))
)

role_permission_table = Table(
    "role_permissions",
    meta,
    Column("id",Integer,primary_key=True),
    Column("roleId",Integer,ForeignKey("roles.id")),
    Column("permissionId",Integer,ForeignKey("permissions.id"))
)

invite_table = Table(
    "invite",
    meta,
    Column("id",Integer,primary_key=True),
    Column("email",String(255)),
    Column("role_id",Integer,ForeignKey("roles.id")),
    Column("token",String(255))
)