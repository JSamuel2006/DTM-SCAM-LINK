import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

def create_db():
    conn = None
    try:
        conn = psycopg2.connect(
            dbname='postgres',
            user='postgres',
            password='supersecretkey123',
            host='localhost',
            port='5432'
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()
        cur.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'scansafe'")
        exists = cur.fetchone()
        if not exists:
            cur.execute('CREATE DATABASE scansafe')
            print("Database scansafe created successfully.")
        else:
            print("Database scansafe already exists.")
        cur.close()
    except Exception as e:
        print("Error creating database:", e)
    finally:
        if conn is not None:
            conn.close()

if __name__ == '__main__':
    create_db()
