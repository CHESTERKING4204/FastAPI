from sqlalchemy import create_engine
from sqlalchemy import MetaData

engine = create_engine("mysql+pymysql://root:@localhost/user_db")
meta = MetaData()
