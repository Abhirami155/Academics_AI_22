import urllib.request, json

data = json.dumps({
    "name": "Alice",
    "age": 20,
    "attendance": 85,
    "prev_marks": 72,
    "study_hours": 5,
    "internal_score": 78,
    "extracurricular": True
}).encode()

req = urllib.request.Request(
    "http://localhost:5001/api/predict",
    data=data,
    headers={"Content-Type": "application/json"},
    method="POST"
)
with urllib.request.urlopen(req, timeout=20) as resp:
    result = json.loads(resp.read())
    print(json.dumps(result, indent=2))
