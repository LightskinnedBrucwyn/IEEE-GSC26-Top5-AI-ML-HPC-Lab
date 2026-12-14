FROM python:3.12-slim
WORKDIR /lab
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY lab.py template.html test_lab.py ./
RUN python -m unittest -v && python lab.py && mkdir site && mv index.html site/
USER 10001
EXPOSE 8000
CMD ["python","-m","http.server","8000","--directory","site"]
