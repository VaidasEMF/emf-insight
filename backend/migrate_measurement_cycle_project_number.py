
from sqlalchemy import inspect, text

from db.database import engine


def migrate_measurement_cycle_project_number():

    if engine.dialect.name != "postgresql":
        raise RuntimeError("This migration requires PostgreSQL.")

    inspector = inspect(engine)

    if not inspector.has_table("measurement_cycles"):
        raise RuntimeError(
            "measurement_cycles table does not exist."
        )

    with engine.begin() as connection:

        # Verify required columns exist.
        columns = {
            column["name"]
            for column in inspector.get_columns(
                "measurement_cycles"
            )
        }

        required_columns = {
            "property_id",
            "project_id",
            "cycle_number",
        }

        missing_columns = required_columns - columns

        if missing_columns:
            raise RuntimeError(
                f"Missing columns: {missing_columns}"
            )

        # Remove old Property-level uniqueness.
        connection.execute(text("""
            ALTER TABLE measurement_cycles
            DROP CONSTRAINT IF EXISTS
            uq_measurement_cycles_property_number
        """))

        # Add Project-level uniqueness.
        connection.execute(text("""
            ALTER TABLE measurement_cycles
            ADD CONSTRAINT uq_measurement_cycles_project_number
            UNIQUE (project_id, cycle_number)
        """))

    # Verify the new constraint.
    inspector = inspect(engine)

    unique_constraints = inspector.get_unique_constraints(
        "measurement_cycles"
    )

    project_constraint_exists = any(
        constraint["name"]
        == "uq_measurement_cycles_project_number"
        and constraint["column_names"] == [
            "project_id",
            "cycle_number",
        ]
        for constraint in unique_constraints
    )

    if not project_constraint_exists:
        raise RuntimeError(
            "Migration verification failed. "
            "Project-level cycle uniqueness is missing."
        )

    print("Migration completed successfully.")
    print(
        "Verified unique constraint: "
        "(project_id, cycle_number)"
    )


if __name__ == "__main__":
    migrate_measurement_cycle_project_number()
