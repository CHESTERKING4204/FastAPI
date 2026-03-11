from fastapi import FastAPI
from fastapi import HTTPException
from config.db import engine
from models.index import users
from models.index import address
from models.index import jobs
from models.index import role_table
from models.index import permission_table
from models.index import role_permission_table
from models.index import invite_table
from fastapi.middleware.cors import CORSMiddleware
from schema.user import User
from schema.user import UserLogin
from schema.user import addressCreate
from schema.user import ForgotPassword
from schema.user import VerifyOTP
from schema.user import ChangePassword
from schema.user import jobAdd
from schema.user import inviteRole
import bcrypt
from auth.auth import create_access_token
from sqlalchemy import or_
from fastapi import Query
from sqlalchemy import func, select

import secrets
import random
import mailtrap as mt
import smtplib
from email.message import EmailMessage

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:8000"
        ],  # React and RelationShip URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def read_root(id:int,role:str,page: int = Query(1), limit: int = Query(6), jobs_page: int = Query(1), jobs_limit: int = Query(6)):

    offset = (page - 1) * limit
    jobs_offset = (jobs_page - 1) * jobs_limit

    with engine.connect() as conn:

        # subAdmin return blank page
        if role == "subAdmin":
            
            total = conn.execute(
                select(func.count()).select_from(jobs).where(jobs.c.user_id == id)
            ).scalar()

            getJobs = conn.execute(
                select(jobs).where(jobs.c.user_id == id).limit(limit).offset(offset)
            )

            rows = getJobs.fetchall()
            return {
                "data":[dict(row._mapping) for row in rows],    
                "total": total
            }

        # superAdmin 

        total = conn.execute(
            select(func.count()).select_from(users)
        ).scalar()

        result = conn.execute(
            select(users).limit(limit).offset(offset)
        )

        # Get total jobs count
        jobs_total = conn.execute(
            select(func.count()).select_from(jobs)
        ).scalar()

        jobRef = conn.execute(
            select(
                jobs.c.id,
                jobs.c.job_title,
                jobs.c.company,
                jobs.c.description,
                users.c.name,
                users.c.email
            )
            .select_from(
                jobs.join(users, jobs.c.user_id == users.c.id)
            )
            .limit(jobs_limit)
            .offset(jobs_offset)
        )


        rows = result.fetchall()
        getJobs = jobRef.fetchall()
        
        return {
            "users": [dict(row._mapping) for row in rows],
            "jobs":  [dict(row._mapping) for row in getJobs],
            "total": total,
            "jobs_total": jobs_total
        }


@app.post("/user")
async def create_user(user: User):
    with engine.begin() as conn:

        find = conn.execute(users.select().where(users.c.email == user.email)).fetchone()

        if find:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        if user.token:
            invite_data = conn.execute(
                invite_table.select().where(invite_table.c.token == user.token)
            ).fetchone()

            if not invite_data:
                raise HTTPException(status_code=400,detail="Invalid Invite Token")
            
            role_id = invite_data.role_id

            #hash password
            salt = bcrypt.gensalt()
            hashed_password = bcrypt.hashpw(user.password.encode("utf-8"),salt)

            role_name = conn.execute(
                select(role_table.c.role).where(role_table.c.id == role_id)
            ).scalar()
            
            conn.execute(
                users.insert().values(
                    name=user.name,
                    email=user.email,
                    password=hashed_password.decode("utf-8"),
                    role = role_name
                )
            )

            #delete from the invite table
            conn.execute(
                invite_table.delete().where(invite_table.c.token == user.token)
            )

            return {"message":"User Created Via Invite along with Role Assigining"}

        salt = bcrypt.gensalt()
        hashed_password = bcrypt.hashpw(user.password.encode('utf-8'), salt)
        conn.execute(
            users.insert().values(
                name=user.name,
                email=user.email,
                password=hashed_password.decode('utf-8')
            )
        )
    return {"message": "User created successfully"}


@app.post("/login")
async def login(user: UserLogin):

    with engine.connect() as conn:

        result = conn.execute(
            users.select().where(users.c.email == user.email)
        )

        db_user = result.fetchone()

        if db_user is None:
            raise HTTPException(status_code=404, detail="User not found")

        stored_password = db_user._mapping["password"].encode("utf-8")
        input_password = user.password.encode("utf-8")

        # check password
        if not bcrypt.checkpw(input_password, stored_password):
            raise HTTPException(status_code=401, detail="Invalid password")

        role_query = conn.execute(
            select(users.c.role).where(users.c.email == user.email)
        ).scalar()

        user_id = conn.execute(
            select(users.c.id).where(users.c.email == user.email)
        ).scalar()

        token = create_access_token(
            data={"sub": str(user_id)}
        )

        return {
            "ID": user_id,
            "email": user.email,
            "token": token,
            "role": role_query
        }


@app.get("/user/{user_id}")
async def read_user(user_id: int):
    with engine.connect() as conn:
        result = conn.execute(users.select().where(users.c.id == user_id))
        add = conn.execute(address.select().where(address.c.user_id == user_id))

        user = result.fetchone()
        allAddress = add.fetchall()

        if user is None:
            raise HTTPException(status_code=404, detail="User not found")

        user_dict = dict(user._mapping)

        address_list = [dict(addr._mapping) for addr in allAddress]

        user_dict["addresses"] = address_list

        return user_dict


@app.put("/user/{user_id}")
async def update_user(user_id: int, user: User):
    with engine.begin() as conn:

        # Check if user exists
        result = conn.execute(
            users.select().where(users.c.id == user_id)
        )
        existing_user = result.fetchone()

        if existing_user is None:
            raise HTTPException(status_code=404, detail="User not found")

        # Update user
        conn.execute(
            users.update()
            .where(users.c.id == user_id)
            .values(
                name=user.name,
                email=user.email,
                password=user.password
            )
        )

    return {"message": "User updated successfully"}

@app.delete("/user/{user_id}")
async def delete_user(user_id: int):
    with engine.begin() as conn:

        result = conn.execute(
            users.select().where(users.c.id == user_id)
        )
        existing_user = result.fetchone()

        if existing_user is None:
            raise HTTPException(status_code=404, detail="User not found")

        conn.execute(
            address.delete().where(address.c.user_id == user_id)
        )

        conn.execute(
            users.delete().where(users.c.id == user_id)
        )

    return {"message": "User deleted successfully"}

@app.get("/address/{user_id}")
async def get_address(user_id: int):
    with engine.connect() as conn:
        query = address.select().where(address.c.user_id == user_id)
        result = conn.execute(query)
        rows = result.fetchall()

        return [dict(row._mapping) for row in rows]
    
@app.post("/address")
async def add_address(data: addressCreate):

    with engine.begin() as conn:

        query = address.insert().values(
            user_id=data.user_id,
            address=data.address
        )

        conn.execute(query)
        conn.commit()

        return {"message": "Address added successfully"}

@app.get("/search")
async def search_user(query: str):
    with engine.connect() as conn:

        result = conn.execute(
            users.select().where(
                or_(
                    users.c.name.ilike(f"%{query}%"),
                    users.c.email.ilike(f"%{query}%"),
                    users.c.id.ilike(f"%{query}%")
                )
            )
        )

        rows = result.fetchall()

        return [dict(row._mapping) for row in rows]

otp_store = {}

from fastapi import HTTPException
from email.message import EmailMessage
import smtplib
import random

@app.post("/forgot-password")
async def forgot_password(data: ForgotPassword):
    email = data.email

    try:
        with engine.begin() as conn:
            result = conn.execute(
                users.select().where(users.c.email == email)
            ).fetchone()

            if not result:
                raise HTTPException(status_code=404, detail="Email not found")

        generated_otp = random.randint(1000, 9999)

        otp_store[email] = str(generated_otp)

        sender_email = "chesterking4024@gmail.com"
        receiver_email = email
        app_password = "wohr hihe jtcv vzav"

        msg = EmailMessage()
        msg['Subject'] = "Password Reset OTP"
        msg['From'] = "Shivansh Garg <sender_email>"
        msg['To'] = receiver_email

        msg.set_content(f"The OTP is {generated_otp}")

        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(sender_email, app_password)

        server.send_message(msg)

        server.quit()

        return {"message": "OTP sent successfully"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        # mail = mt.Mail(
        #     sender=mt.Address(
        #         email="hello@demomailtrap.co",
        #         name="Mailtrap Test"
        #     ),
        #     to=[mt.Address(email=email)],
        #     subject="Password Reset OTP",
        #     text=f"Your OTP is {generated_otp}",
        #     category="Integration Test",
        # )

        # client = mt.MailtrapClient(
        #     token="3cfb890d123b7b2028bcbff0bc6f28c5"
        # )

    #     client.send(mail)

    #     return {"message":"OTP sent successfully"}

    # except Exception as e:
    #     raise HTTPException(status_code=500,detail=str(e))
    

@app.post("/verify-otp")
async def verify_otp(data: VerifyOTP):

    email = data.email
    entered_otp = data.otp

    if email not in otp_store:
        raise HTTPException(status_code=400,detail="OTP not requested")

    if otp_store[email] != entered_otp:
        raise HTTPException(status_code=400,detail="Invalid OTP")

    del otp_store[email]

    return {"message":"OTP verified successfully"}

@app.post("/changePassword")
async def change_password(data: ChangePassword):

    email = data.email
    new_password = data.password

    try:
        with engine.begin() as conn:

            result = conn.execute(
                users.select().where(users.c.email == email)
            ).fetchone()

            if not result:
                raise HTTPException(status_code=404, detail="User not found")

            stored_password = result._mapping["password"].encode("utf-8")

            if bcrypt.checkpw(new_password.encode("utf-8"), stored_password):
                raise HTTPException(
                    status_code=400,
                    detail="New password cannot be the same as the old password"
                )

            salt = bcrypt.gensalt()
            hashed_password = bcrypt.hashpw(new_password.encode("utf-8"), salt)

            conn.execute(
                users.update()
                .where(users.c.email == email)
                .values(password=hashed_password.decode("utf-8"))
            )

        return {"message": "Password changed successfully"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    

@app.post("/jobAdd")
def add_job(data: jobAdd):
    with engine.begin() as conn:
        conn.execute(
            jobs.insert().values(
                user_id=data.user_id,
                job_title=data.job_title,
                company=data.company,
                description=data.description
            )
        )
    return {"message": "Job added successfully"}


@app.post("/roleLogin")
def role_login(data:UserLogin):
    with engine.begin() as conn:

        roleInfo = conn.execute(
            select(users.c.role).where(users.c.email == data.email)
        ).fetchone()

        roleId = conn.execute(
            select(role_table.c.id).where(role_table.c.role == roleInfo[0])
        ).fetchone()

        role_id = roleId[0]

        query = select(permission_table.c.module).select_from(
            role_permission_table.join(
                permission_table,
                role_permission_table.c.permissionId == permission_table.c.id
            )
        ).where(role_permission_table.c.roleId == role_id)

        permi = conn.execute(query).fetchall()

        result = [p.module for p in permi]

        return {
            "roles" : roleInfo[0],
            "permissions" : result
        }

@app.post("/inviteRole")
def invite_role(data: inviteRole):

    with engine.begin() as conn:

        email = data.email
        role = data.role

        roleId = conn.execute(
            select(role_table.c.id).where(role_table.c.role == role)
        ).fetchone()

        if not roleId:
            return {"error": "Role not found"}

        role_id = roleId[0]

        # generate invite token
        token = secrets.token_urlsafe(16)

        # store invite in database
        conn.execute(
            invite_table.insert().values(
                email=email,
                role_id=role_id,
                token=token
            )
        )

        # create invite link
        invite_link = f"http://localhost:3000/?token={token}&email={email}"

        # email config
        sender_email = "chesterking4024@gmail.com"
        receiver_email = email
        app_password = "wohr hihe jtcv vzav"

        msg = EmailMessage()
        msg['Subject'] = "You Are Invited"
        msg['From'] = f"Shivansh Garg <{sender_email}>"
        msg['To'] = receiver_email

        msg.set_content(
f"""
Hello,

You have been invited to join the system.

Role Assigned: {role}

Click the link below to register:

{invite_link}

If you did not expect this invitation, please ignore this email.

Regards,
Shivansh Garg
"""
        )

        # send email
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(sender_email, app_password)

        server.send_message(msg)
        server.quit()

        return {
            "message": "Invite sent successfully",
            "invite_link": invite_link
        }


