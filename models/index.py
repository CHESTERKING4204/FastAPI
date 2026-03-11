from models.user import users
from config.db import engine, meta
from models.user import address
from models.user import jobs
from models.user import role_table
from models.user import permission_table
from models.user import role_permission_table
from models.user import invite_table

meta.create_all(engine)

