import unittest
import json
import os
import app

class TestIrnoviaTribunal(unittest.TestCase):
    def setUp(self):
        app.app.config['TESTING'] = True
        self.client = app.app.test_client()
        # Clean test files
        if os.path.exists(app.LAWS_FILE):
            os.remove(app.LAWS_FILE)
        if os.path.exists(app.CASES_FILE):
            os.remove(app.CASES_FILE)

    def tearDown(self):
        if os.path.exists(app.LAWS_FILE):
            os.remove(app.LAWS_FILE)
        if os.path.exists(app.CASES_FILE):
            os.remove(app.CASES_FILE)

    def test_get_laws(self):
        response = self.client.get('/api/laws')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertGreater(len(data), 0)
        self.assertEqual(data[0]['id'], 'const_1')

    def test_post_laws(self):
        new_laws = [
            {"id": "test_1", "category": "Тест", "title": "Статья Тест", "content": "Текст теста"}
        ]
        response = self.client.post('/api/laws', json=new_laws)
        self.assertEqual(response.status_code, 200)

        # Verify saved correctly
        response_get = self.client.get('/api/laws')
        data = json.loads(response_get.data)
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['id'], 'test_1')

    def test_post_case_local_verdict(self):
        case_data = {
            "defendant": "Иван Синешароваров",
            "plaintiff": "Атаман Петр",
            "prosecutor": "Министр Прокурорович",
            "advocate": "", # Optional, left empty
            "details": "Украл три канистры Аионийского Огня с завода в Назарии.",
            "laws": ["mil_1"],
            "apiKey": "" # Test local fallback
        }
        response = self.client.post('/api/cases', json=case_data)
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn("verdict", data)
        self.assertIn("Иван Синешароваров", data["verdict"])
        self.assertIn("Аионийского Огня", data["verdict"])
        self.assertIn("Министр Прокурорович", data["verdict"])
        # Advocate is omitted
        self.assertIn("адвокат отсутствует", data["verdict"].lower())

    def test_post_case_with_advocate_and_prosecutor(self):
        case_data = {
            "defendant": "Василий Саботер",
            "plaintiff": "Капитан Свободных Кузнецов",
            "prosecutor": "Прокурор Громов",
            "advocate": "Адвокат Либералков",
            "details": "Подозревается в связях с Северным Краем и попытке сдать Гатчину.",
            "laws": ["anti_esp_1"],
            "apiKey": ""
        }
        response = self.client.post('/api/cases', json=case_data)
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn("Прокурор Громов", data["verdict"])
        self.assertIn("Адвокат Либералков", data["verdict"])
        self.assertIn("Северным Краем", data["verdict"])

if __name__ == '__main__':
    unittest.main()
