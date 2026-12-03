
import unittest
from types import SimpleNamespace

from fastapi import FastAPI
from fastapi.testclient import TestClient

from sqlalchemy import create_engine
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from db.base import Base

# Register all models required by the imported router and relationships.
from models.user import User
from models.notification import Notification
from models.property import Property
from models.property_health_record import PropertyHealthRecord
from models.assessment import Assessment
from models.project import Project
from models.project_version import ProjectVersion
from models.report import Report
from models.measurement_cycle import MeasurementCycle
from models.measurement_cycle_floor import MeasurementCycleFloor
from models.measurement_cycle_data import MeasurementCycleData
from models.home_deeper_analysis import HomeDeeperAnalysis

from auth.dependencies import get_current_user, get_db
from routes.projects import router as projects_router


# SQLite does not natively support PostgreSQL JSONB.
# This adapter applies only to the isolated test database.
@compiles(JSONB, "sqlite")
def compile_jsonb_for_sqlite(element, compiler, **kwargs):
    return "JSON"


class PropertyDeeperAnalysesAPITests(unittest.TestCase):

    def setUp(self):
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )

        Base.metadata.create_all(bind=self.engine)

        self.TestSession = sessionmaker(
            bind=self.engine,
            autoflush=False,
            autocommit=False,
        )

        self.db = self.TestSession()

        self.owner = User(
            email="owner@example.com",
            hashed_password="test-password",
            first_name="Property",
            last_name="Owner",
        )

        self.other_user = User(
            email="other@example.com",
            hashed_password="test-password",
            first_name="Other",
            last_name="User",
        )

        self.db.add_all([self.owner, self.other_user])
        self.db.flush()

        self.property_one = Property(
            property_uid="TEST-PROPERTY-001",
            property_reference="TEST-001",
            owner_user_id=self.owner.id,
            name="Main Test Property",
        )

        self.property_two = Property(
            property_uid="TEST-PROPERTY-002",
            property_reference="TEST-002",
            owner_user_id=self.other_user.id,
            name="Other Test Property",
        )

        self.db.add_all([
            self.property_one,
            self.property_two,
        ])
        self.db.flush()

        self.phr_one = PropertyHealthRecord(
            phr_uid="TEST-PHR-001",
            phr_reference="PHR-TEST-001",
            property_id=self.property_one.id,
            status="active",
            record_data={},
        )

        self.phr_two = PropertyHealthRecord(
            phr_uid="TEST-PHR-002",
            phr_reference="PHR-TEST-002",
            property_id=self.property_two.id,
            status="active",
            record_data={},
        )

        self.db.add_all([self.phr_one, self.phr_two])
        self.db.flush()

        self.project_one = Project(
            name="Home Project One",
            data={"type": "home"},
            user_id=self.owner.id,
            property_id=self.property_one.id,
        )

        self.project_two = Project(
            name="Home Project Two",
            data={"type": "home"},
            user_id=self.owner.id,
            property_id=self.property_one.id,
        )

        self.project_other = Project(
            name="Other Property Project",
            data={"type": "home"},
            user_id=self.other_user.id,
            property_id=self.property_two.id,
        )

        self.db.add_all([
            self.project_one,
            self.project_two,
            self.project_other,
        ])
        self.db.flush()

        self.analysis_one = HomeDeeperAnalysis(
            project_id=self.project_one.id,
            property_id=self.property_one.id,
            property_health_record_id=self.phr_one.id,
            measurement_cycle_id=None,
            measurement_cycle_number=1,
            coverage_percent=75,
            credit_product_key="home_deeper_first",
            analysis_data={
                "analysis_type": "deeper_analysis",
                "recommendations": [
                    {"priority": "high", "title": "Test recommendation"}
                ],
            },
            warnings=["Test warning"],
        )

        self.analysis_two = HomeDeeperAnalysis(
            project_id=self.project_two.id,
            property_id=self.property_one.id,
            property_health_record_id=self.phr_one.id,
            measurement_cycle_id=None,
            measurement_cycle_number=2,
            coverage_percent=85,
            credit_product_key="home_deeper_repeat",
            analysis_data={
                "analysis_type": "deeper_analysis",
                "recommendations": [],
            },
            warnings=[],
        )

        self.analysis_other = HomeDeeperAnalysis(
            project_id=self.project_other.id,
            property_id=self.property_two.id,
            property_health_record_id=self.phr_two.id,
            measurement_cycle_id=None,
            measurement_cycle_number=1,
            coverage_percent=90,
            credit_product_key="home_deeper_first",
            analysis_data={"analysis_type": "other_property"},
            warnings=[],
        )

        self.db.add_all([
            self.analysis_one,
            self.analysis_two,
            self.analysis_other,
        ])

        self.db.commit()

        self.app = FastAPI()
        self.app.include_router(projects_router)

        def override_get_db():
            try:
                yield self.db
            finally:
                pass

        def override_get_current_user():
            return SimpleNamespace(id=self.owner.id)

        self.app.dependency_overrides[get_db] = override_get_db
        self.app.dependency_overrides[get_current_user] = (
            override_get_current_user
        )

        self.client = TestClient(self.app)

    def tearDown(self):
        self.client.close()
        self.db.close()
        Base.metadata.drop_all(bind=self.engine)
        self.engine.dispose()

    def test_owner_gets_analyses_from_multiple_projects(self):
        response = self.client.get(
            f"/property/{self.property_one.property_uid}/deeper-analyses"
        )

        self.assertEqual(response.status_code, 200)

        data = response.json()

        self.assertEqual(data["status"], "ok")
        self.assertEqual(
            data["property_uid"],
            self.property_one.property_uid,
        )
        self.assertEqual(
            data["property_health_record_id"],
            self.phr_one.id,
        )

        self.assertEqual(data["total"], 2)
        self.assertEqual(len(data["analyses"]), 2)

        returned_project_ids = {
            item["project_id"]
            for item in data["analyses"]
        }

        self.assertEqual(
            returned_project_ids,
            {
                self.project_one.id,
                self.project_two.id,
            },
        )

        returned_analysis_ids = {
            item["analysis_id"]
            for item in data["analyses"]
        }

        self.assertEqual(
            returned_analysis_ids,
            {
                self.analysis_one.id,
                self.analysis_two.id,
            },
        )

        self.assertNotIn(
            self.analysis_other.id,
            returned_analysis_ids,
        )
    def test_analysis_data_and_warnings_are_returned(self):
        response = self.client.get(
            f"/property/{self.property_one.property_uid}/deeper-analyses"
        )

        self.assertEqual(response.status_code, 200)

        analyses = response.json()["analyses"]

        first_analysis = next(
            item
            for item in analyses
            if item["analysis_id"] == self.analysis_one.id
        )

        self.assertEqual(
            first_analysis["credit_used"],
            "home_deeper_first",
        )

        self.assertEqual(
            first_analysis["coverage_percent"],
            75,
        )

        self.assertEqual(
            first_analysis["measurement_cycle_number"],
            1,
        )

        self.assertEqual(
            first_analysis["analysis"]["analysis_type"],
            "deeper_analysis",
        )

        self.assertEqual(
            first_analysis["warnings"],
            ["Test warning"],
        )

        self.assertIsNotNone(first_analysis["created_at"])

    def test_other_user_cannot_access_property(self):
        def override_other_user():
            return SimpleNamespace(id=self.other_user.id)

        self.app.dependency_overrides[get_current_user] = (
            override_other_user
        )

        response = self.client.get(
            f"/property/{self.property_one.property_uid}/deeper-analyses"
        )

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["detail"], "Property not found")

    def test_nonexistent_property_returns_404(self):
        response = self.client.get(
            "/property/999999/deeper-analyses"
        )

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["detail"], "Property not found")

    def test_property_without_analyses_returns_empty_list(self):
        empty_property = Property(
            property_uid="TEST-PROPERTY-EMPTY",
            property_reference="TEST-EMPTY",
            owner_user_id=self.owner.id,
            name="Property Without Analyses",
        )

        self.db.add(empty_property)
        self.db.commit()
        self.db.refresh(empty_property)

        response = self.client.get(
            f"/property/{empty_property.property_uid}/deeper-analyses"
        )

        self.assertEqual(response.status_code, 200)

        data = response.json()

        self.assertEqual(data["total"], 0)
        self.assertEqual(data["analyses"], [])
        self.assertIsNone(data["property_health_record_id"])


if __name__ == "__main__":
    unittest.main()
