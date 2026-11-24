# MEMÒRIA TÈCNICA I INFORME DEFINITIU DEL PROJECTE
## Plataforma de Reserves de Cinema YourTicket (Arquitectura Cloud AWS)

---

### DADES DEL PROJECTE I ENFOCAMENT TÈCNIC
- **Projecte:** YourTicket — Private Screening Club & Cinema Boutique Platform
- **Tipus de Projecte:** Aplicació Web Distribuïda i Desacoblada al Núvol (Cloud Native SPA)
- **Infraestructura Cloud:** Amazon Web Services (AWS EC2, S3, SQS, IAM, STS) & Aiven Cloud (PostgreSQL)
- **Backend:** FastAPI, Uvicorn, SQLAlchemy, Boto3, Pydantic, Bcrypt (Python 3.12/3.14 a Ubuntu EC2)
- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Canvas Confetti
- **IP Pública Backend (Elastic IP):** `http://35.180.213.171:8000` (Instància `i-08a97d2dcc13a8e82`, regió `eu-west-3` París)
- **URL Pública Frontend (S3 Static Hosting):** `http://yourticket-web-app.s3-website.eu-west-3.amazonaws.com/`

---

## 1. Enunciat Original i Fonaments Teòrics d'AWS

### 1.1. L'Enunciat Original de Pràctiques
> *"El front-end li demana al servidor (instància EC2) com tenir accés al S3 (pista: ús de codis temporals, que dona l'API). Una vegada tens la connexió, connecta amb S3 i li arriben les dades, dona igual la quantitat, ho suporta.*  
> *Utilitza una cua per controlar l'accés i el retorn, gestionat amb un programa en Python executat a la màquina virtual EC2."*

### 1.2. Explicació Detallada dels Conceptes Clau

#### A. Servidor en Màquina Virtual (Amazon EC2) i Rols IAM
En una arquitectura cloud professional, cap clau privada (`AWS_ACCESS_KEY_ID` o `AWS_SECRET_ACCESS_KEY`) no s'ha d'escriure ni emmagatzemar mai al codi font ni als fitxers de configuració de la instància. 
- S'assigna un **IAM Role** (`YourTicket-EC2-Role`) amb l'entitat de confiança `ec2.amazonaws.com` directament al perfil de la instància EC2 (`i-08a97d2dcc13a8e82`).
- El servei de metadades d'AWS (`IMDS`) s'encarrega d'injectar automàticament credencials rotatòries a la llibreria oficial `boto3`. D'aquesta manera, l'aplicació Python s'autentica amb **AWS STS** de forma transparent, segura i sense cap credencial permanent exposada.

#### B. Credencials Temporals i Accés Segur (AWS STS / Presigned URLs)
Per tal de no exposar claus mestres al navegador del client (front-end):
- **Front-end:** Sol·licita permís a la instància EC2 per llegir recursos privats (com entrades o imatges) o pujar arxius pesats (fotos de perfil, captures de ressenyes).
- **Backend a EC2:** Mitjançant `boto3.client('s3')`, genera una **URL pre-signada (Presigned URL)** amb un temps d'expiració limitat (per exemple, 3600 segons) i un permís criptogràficament restringit (com `get_object` o `put_object`).
- **Accés Directe:** El navegador es comunica directament amb Amazon S3 per pujar o descarregar el recurs multimèdia. Això descarrega completament la CPU i l'amplada de banda del servidor EC2, eliminant colls d'ampolla.

#### C. Emmagatzematge i Escalabilitat (Amazon S3)
**Amazon S3 (Simple Storage Service)** és un sistema d'emmagatzematge d'objectes amb una durabilitat dissenyada de 99.999999999% (11 9's) i capacitat elàstica il·limitada. Permet gestionar des de pocs kilobytes fins a petabytes de dades sense dependre de l'espai de disc de la màquina EC2. A YourTicket s'utilitza amb una doble finalitat:
1. **Allotjament Web Estàtic:** Bucket `yourticket-web-app` que serveix la Single Page Application (SPA) en React compilada amb Vite.
2. **Emmagatzematge d'Arxius i Multimèdia:** Bucket privat `yourticket-storage` per a imatges de cartellera, fotos d'avatares, imatges adjuntes a ressenyes i tiquets PDF.

#### D. Control de Flux i Concurrència (AWS SQS)
**Amazon SQS (Simple Queue Service)** actua com un intermediari (*message broker*) per desacoblar completament la recepció de comandes del seu processament pesat:
- **Control de Càrrega (Traffic Smoothing):** Si hi ha un pic d'usuaris comprant entrades simultàniament, les sol·licituds es dipositen a la cua SQS en lloc de saturar la CPU o la base de dades.
- **Processament Asíncron:** El procés worker (executat en segon pla en Python) processa els missatges a la velocitat que el sistema pot absorbir, garantint tolerància a fallades i que cap petició es perdi.

---

## 2. Plantejament Conceptual Inicial (Pla Teòric de Classe)

En la primera fase de l'exercici es va dissenyar un esquema conceptual basat en l'estalvi màxim de costos i execució sota demanda:

1. **La Petició (Frontend):** L'usuari accedeix a una pàgina estàtica a S3, omple un formulari (nom, correu, tipus de tiquet) i clica "Comprar".
2. **La Recepció (El Porter - API Gateway):** Un endpoint HTTP a AWS API Gateway rep el POST i l'injecta directament a una cua Amazon SQS, retornant a l'usuari: *"La teva petició s'està processant"*.
3. **El Despertador (CloudWatch):** Una mètrica de CloudWatch detecta que la cua passa de 0 a > 0 missatges (`ApproximateNumberOfMessagesVisible > 0`) i dispara una alarma que envia una ordre automàtica d'encesa a la màquina EC2.
4. **El Processament (Worker a EC2):** L'EC2 arrenca. Un script en Python configurat al sistema operatiu (`systemd` o `cron`) llegeix la cua SQS, genera un fitxer amb les dades de la compra (MVP inicial en `.txt`, posteriorment PDF amb codi QR), el puja a S3 i elimina el missatge de la cua.
5. **L'Apagada Automàtica (CloudWatch):** Quan la cua roman buida durant 5 minuts (`ApproximateNumberOfMessagesVisible == 0`), una segona alarma de CloudWatch apaga la instància EC2 per estalviar costos de computació.

---

## 3. El Punt d'Inflexió: Requisits "EXTRES" i Canvi de Pla de Treball

A mitjan projecte, es van incorporar requeriments funcionals avançats que van fer necessari transformar el disseny teòric en una aplicació interactiva de producció completa:

### 3.1. Nous Requeriments Fixats
1. **Pujada d'arxius des del navegador:** El client ha de poder enviar imatges i documents reals cap al núvol.
2. **Aplicació real de Cinema amb Gestió d'Aforament Estricte:**
   - La plataforma passa a ser una aplicació de reserva d'entrades per a una sala de cinema VIP.
   - La cua s'ha d'utilitzar per gestionar l'emissió diferida d'entrades.
   - **Regla d'or:** No es pot reservar el mateix seient dues vegades; si una butaca està ocupada, ha de quedar bloquejada visualment i rebutjada de forma atòmica a la base de dades.
3. **Mòdul de Comentaris i Ressenyes Multimèdia:** Cada pel·lícula ha de permetre que els usuaris publiquin valoracions acompanyades de captures o imatges desades de forma privada a S3.
4. **Mòdul d'Identitat i Autenticació (Login obligatori):** Només els usuaris registrats i autenticats poden reservar butaques o publicar ressenyes.

### 3.2. Comparativa: Disseny Inicial vs. Implementació Definitiva

| Component | Plantejament Inicial (Teòric) | Implementació Definitiva a YourTicket |
|---|---|---|
| **Servidor Backend** | Script efímer encès per CloudWatch únicament quan SQS > 0. | Servidor **FastAPI + Uvicorn** actiu 24/7 a EC2 Ubuntu (`t2.micro`) amb **IP Elàstica dedicada (`35.180.213.171`)** per atendre API REST en temps real. |
| **Arquitectura de Cua** | Cua SQS estàndard de pas immediat. | Cua SQS estàndard amb **Retard de Lliurament (`DelaySeconds = 900` / 15 minuts)** per a simulació de cua diferida de validació d'entrades. |
| **Frontend** | Formulari estàtic HTML bàsic per emetre un `.txt`. | **SPA moderna en React + Vite + Tailwind CSS** amb selector de tema (Sala Noir / Galeria Crema), mapa de butaques 2D i bústia diferida. |
| **Allotjament Web** | S3 bàsic. | **S3 Static Website Hosting** (`yourticket-web-app.s3-website.eu-west-3.amazonaws.com`) amb polítiques de distribució pública. |
| **Base de Dades** | Sense base de dades relacional (MVP només fitxers a S3). | **Clúster gestionat Aiven PostgreSQL** amb taules relacionals `usuaris`, `reserves`, `pelicules` i restriccions d'integritat (`UNIQUE`, `CHECK`). |
| **Autenticació** | Plantejament inicial amb Amazon Cognito. | **Sistema d'autenticació autònom natiu a FastAPI + PostgreSQL**, amb hashing de contrasenyes mitjançant **bcrypt** i gestió de sessió segura. |

---

## 4. Fase 1: Infraestructura Base, Rol IAM i Desplegament de l'API a EC2

### 4.1. Instància EC2 i Assignació de Rol IAM
Es va aprovisionar una instància Amazon EC2 a la regió d'Europa (París) `eu-west-3`:
- **Nom:** `YourTicket-Backend`
- **ID d'instància:** `i-08a97d2dcc13a8e82`
- **Tipus:** `t2.micro` (1 vCPU, 1 GiB RAM, elegible per a la capa gratuïta d'AWS)
- **Sistema Operatiu:** Ubuntu 24.04 LTS
- **IP Privada:** `172.31.13.160`
- **IP Pública Elàstica (Elastic IP):** `35.180.213.171` (inicialment `15.237.251.126`, convertida a IP elàstica fixa per evitar canvis d'adreça IP en reiniciar la instància).

Per complir amb el principi de mínim privilegi i seguretat sense credencials exposades:
1. Es va crear el rol IAM `YourTicket-EC2-Role` (ARN: `arn:aws:iam::071025945362:role/YourTicket-EC2-Role`).
2. Entitat de confiança configurada per al servei `ec2.amazonaws.com` amb acció `sts:AssumeRole`.
3. Polítiques administrades associades:
   - `AmazonS3FullAccess`
   - `AmazonSQSFullAccess`
4. S'associa el rol directament com a perfil d'instància a `i-08a97d2dcc13a8e82`.

### 4.2. Preparació de l'Entorn a Ubuntu i Servidor FastAPI
A la màquina virtual es va aïllar l'entorn de treball al directori `~/yourticket_api`:
```bash
sudo apt update && sudo apt install python3-pip python3-venv libpq-dev -y
mkdir yourticket_api && cd yourticket_api
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn sqlalchemy psycopg2-binary boto3 python-dotenv bcrypt python-multipart
```

Es va crear el fitxer `main.py` inicialitzant l'aplicació FastAPI amb el middleware CORS complet per acceptar peticions des del frontend allotjat a S3:
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import json

app = FastAPI(title="YourTicket API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def estado_servidor():
    return {"estado": "API de YourTicket funcionando correctamente"}
```

El servidor s'executa a través del servidor ASGI Uvicorn:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

---

## 5. Fase 2: Desenvolupament del Frontend Interactiu YourTicket

Com a equip responsable de la construcció del frontend, es va dissenyar i desenvolupar una Single Page Application (SPA) d'autor amb **React 18**, **Vite** i **Tailwind CSS**, orientada a l'experiència d'usuari d'un club de cinema boutique exclusiu.

### 5.1. Identitat Visual i Selector Dinàmic de Tema
La interfície disposa d'un commutador de tema persistent a `localStorage` (`ThemeToggle.jsx` i `ThemeContext.jsx`):
- **Modo Sala (Midnight Cinema Noir):** Fons fosc obsidiana (`#07080B`), resplendors àmbar càlid simulant les làmpades de cortesia de 70mm i panells de vidre esmerilat (*glassmorphism*).
- **Modo Galeria (Editorial Cream & Paper):** Fons ivori càlid (`#F8F7F4`), tipografia editorial neta i superfícies de revista d'art cinematogràfica.

### 5.2. Catàleg Oficial i Resolució d'Errors de Cartellera
Durant la integració amb el backend:
1. Es va detectar que l'accés a pel·lícules individuals llançava errors `404 Not Found` als logs d'Uvicorn (`GET /peliculas/1`).
2. Es va corregir implementant al backend l'endpoint dedicat `GET /peliculas/{pelicula_id}` i normalitzant l'arxiu `peliculas.json` amb 50 títols amb metadades completes (títol, sinopsi, gènere, durada, imatges estables de Wikimedia Commons i Unsplash, i sala de projecció).
3. Al frontend (`HomePage.jsx`, `useMovies.js`), s'ofereixen filtres ràpids per gènere: *Todos, Drama / Crimen, Ciencia Ficción, Acción / Thriller, Fantasía / Aventura, etc.*

### 5.3. Mapa de Butaques 2D (Aforament Estricte de 10 Seients VIP)
La sala de cinema compta amb un aforament exclusiu de 10 espectadors:
- **Fila A (5 butaques):** `A1`, `A2`, `A3`, `A4`, `A5` (VIP Premiere Armchairs)
- **Fila B (5 butaques):** `B1`, `B2`, `B3`, `B4`, `B5` (VIP Suite Loungers)

El frontend (`SeatSelectionPage.jsx`) implementa un mapeig bidireccional transparent entre les coordenades de la sala i els identificadors enters de la base de dades (A1 ↔ 1 ... B5 ↔ 10). Els seients es renderitzen amb tres estats visuals:
- **Lliure:** Butaca interactiva amb efecte hover i micro-elevació.
- **Seleccionat:** Butaca en or radiant amb animació elàstica de confirmació.
- **Ocupat:** Butaca atenuada amb icona de cadenat bloquejat, inhabilitant qualsevol possibilitat de clic.

A més, la vista compta amb un botó interactiu *"Atenuar Luces"* (*Cinema Dimmer*) per simular l'inici de la sessió.

### 5.4. Autenticació d'Usuaris i Rutes Protegides
- **Control d'Accés:** Mitjançant `AuthContext.jsx` i `ProtectedRoute.jsx`, si un visitant anònim intenta accedir al mapa de butaques o reservar una entrada, l'aplicació bloqueja l'acció i el redirigeix al formulari d'accés amb el missatge d'avís corresponent.
- **Login i Registre (`LoginPage.jsx`, `RegisterPage.jsx`):** Formularis cuidats que envien `POST /login` i `POST /register` al backend. En cas d'error (usuari existent o contrasenya errònia), l'aplicació mostra el detall exacte retornat per l'API sense fallar.

### 5.5. Pujada d'Arxius des del Navegador a S3
Complint estrictament el requisit extra de pujada d'arxius:
1. **Foto de Perfil d'Usuari:** A la bústia de tiquets, l'usuari pot seleccionar una foto des del seu dispositiu. El frontend l'envia via `multipart/form-data` a `POST /usuaris/{id}/foto-perfil`.
2. **Ressenyes i Comentaris amb Fotogrames:** A la pàgina de detall de cada pel·lícula (`MovieDetailPage.jsx`), l'usuari pot redactar un comentari, puntuar el film i adjuntar una imatge o captura que s'envia a `POST /resenes`.

### 5.6. Bústia Diferida d'Entrades ("Mis Entradas")
La pàgina `TicketsInboxPage.jsx` materialitza el concepte de cua asíncrona:
- En reservar, el tiquet apareix immediatament a la bústia amb l'estat **"Procesando"** (`PROCESSING`) i una barra d'estat activa.
- Un cop el worker del backend completa el processament a SQS, la reserva passa a l'estat **"Disponible"** (`AVAILABLE`).
- L'entrada es converteix en un passi d'autor troquelat amb codi QR, identificador únic `YT-XXXXX`, botó per imprimir directament (`window.print()`) i enllaç per descarregar el tiquet generat.

---

## 6. Fase 3: Emmagatzematge a Amazon S3 i Cua Asíncrona Amazon SQS

### 6.1. Configuració del Bucket Privat a Amazon S3
Es va crear el bucket privat dedicat a la mateixa regió del backend:
- **Nom del Bucket:** `yourticket-storage`
- **Regió:** `eu-west-3` (París)
- **Accés Públic:** Bloquejat (*Block Public Access: ON*). Els objectes estan estrictament protegits.

Per permetre la comunicació directe des del frontend del navegador a S3, es va configurar la política de **CORS** al bucket:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"]
  }
]
```

### 6.2. Servei de Presigned URLs (`s3_service.py`)
Per complir amb el principi de seguretat sense intermediar contingut pesat a través d'EC2:
```python
import os
import uuid
import boto3

S3_BUCKET_NAME = os.getenv("S3_STORAGE_BUCKET_NAME", "yourticket-storage")
AWS_REGION = os.getenv("AWS_REGION", "eu-west-3")

s3_client = boto3.client("s3", region_name=AWS_REGION)

def pujar_imatge_s3(file_bytes, filename: str) -> str:
    """Puja un arxiu binari a S3 amb un nom únic UUID i retorna la clau interna."""
    extensio = filename.split(".")[-1]
    nom_unic = f"uploads/{uuid.uuid4()}.{extensio}"
    s3_client.upload_fileobj(
        file_bytes,
        S3_BUCKET_NAME,
        nom_unic,
        ExtraArgs={"ContentType": f"image/{extensio}"}
    )
    return nom_unic

def generar_url_signada(object_key: str, expiracio: int = 3600) -> str | None:
    """Genera una Presigned URL temporal per a lectura segura des del navegador."""
    if not object_key:
        return None
    if object_key.startswith("http"):
        return object_key
    return s3_client.generate_presigned_url(
        "get_object",
        Params={"Bucket": S3_BUCKET_NAME, "Key": object_key},
        ExpiresIn=expiracio
    )
```

### 6.3. Cua Amazon SQS amb Retard de Lliurament (`DelaySeconds`)
Es va aprovisionar la cua estàndard a Amazon SQS:
- **Nom de la Cua:** `YourTicket-Entrades-Queue`
- **Tipus:** Cua Estàndard (*Standard Queue*)
- **Retard de Lliurament (*Delivery Delay*):** Configurat a **15 minuts (900 segons)**.
- **Temps d'espera de visibilitat (*Visibility Timeout*):** 30 segons.
- **Temps de retenció de missatges (*Message Retention Period*):** 4 dies.

**Mecanisme del Retard:**  
Quan el client fa `POST /reserves`, el backend registra la reserva i injecta el missatge a la cua. Degut al retard de 900 segons, SQS reté el missatge en estat *"Mensajes retrasats"* (*Delayed Messages*). Durant aquest quart d'hora, el missatge no és visible per a cap consumidor, simulant el període de cua de revisió i emissió en diferit requerit per la pràctica.

---

## 7. Fase 4: Base de Dades Relacional Aiven PostgreSQL i Autenticació

### 7.1. Desplegament del Clúster PostgreSQL a Aiven
Per garantir la persistència de dades, gestió de transaccions i integritat referencial, es va aixecar un servei gestionat gratuït de **PostgreSQL** a la plataforma cloud d'**Aiven**.

Els arxius clau al directori `~/yourticket_api` a EC2 són:
- `database.py`: Gestió del motor de connexió (`engine`) i sessió (`sessionmaker`).
- `models.py`: Declaració dels models SQLAlchemy.
- `init_db.py`: Script d'inicialització automàtica de les taules.

### 7.2. Models Relacionals i Restricció d'Integritat de Seients
A `models.py` es defineixen les entitats clau amb restriccions estrictes:
```python
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, CheckConstraint, UniqueConstraint
from sqlalchemy.sql import func
from database import Base

class Usuari(Base):
    __tablename__ = "usuaris"
    id = Column(Integer, primary_key=True, index=True)
    nickname = Column(String(50), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    foto_perfil_url = Column(String(512), nullable=True)
    creat_a = Column(DateTime(timezone=True), server_default=func.now())

class Reserva(Base):
    __tablename__ = "reserves"
    id = Column(Integer, primary_key=True, index=True)
    pelicula_id = Column(Integer, nullable=False)
    usuari_id = Column(Integer, ForeignKey("usuaris.id", ondelete="CASCADE"), nullable=False)
    seient_numero = Column(Integer, nullable=False)
    estat = Column(String(20), default="processant")
    ruta_entrada_s3 = Column(String(512), nullable=True)
    creada_a = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        # Restricció 1: Sala d'aforament estricte entre 1 i 10 butaques
        CheckConstraint('seient_numero >= 1 AND seient_numero <= 10', name='check_rang_seient'),
        # Restricció 2: Impedeix matemàticament la doble compra de la mateixa butaca
        UniqueConstraint('pelicula_id', 'seient_numero', name='uq_pelicula_seient_unic'),
    )
```

**Garantia anti-overbooking:** Si dos usuaris intenten comprar el mateix seient (per exemple, butaca 3) per a la mateixa pel·lícula, el motor de la base de dades activa la restricció `uq_pelicula_seient_unic` i rebutja de manera immediata i atòmica la segona sol·licitud amb un error 400/IntegrityError, impossibilitant la duplicitat.

### 7.3. Autenticació Nativa Segura amb Bcrypt
Tot i que inicialment es va valorar la integració amb Amazon Cognito, es va optar per un sistema d'autenticació autònom gestionat directament pel backend de FastAPI i la taula `usuaris`:
- Les contrasenyes mai es guarden en text pla; es genera un hash segur utilitzant el mòdul natiu `bcrypt` amb una sal aleatòria (`bcrypt.hashpw(password.encode(), bcrypt.gensalt())`).
- En fer login (`POST /login`), es verifica mitjançant `bcrypt.checkpw()`.
- D'aquesta manera s'evita la complexitat i dependència de proveïdors de tercers, mantenint un sistema robust, ràpid i completament integrat.

---

## 8. Fase 5: Implementació del Worker Asíncron i Cicle de Vida de la Reserva

### 8.1. Arquitectura del Procés Worker
El processament en segon pla està desacoblat de l'API REST:
1. **Execució com a Dimoni:** A la instància EC2, s'executa el script `worker.py` en segon pla supervisat pel sistema operatiu.
2. **Sondeig a SQS (Long Polling):** El worker interroga la cua `YourTicket-Entrades-Queue` mitjançant crides `receive_message(WaitTimeSeconds=20)`.
3. **Desbloqueig del Retard:** Mentre dura el període de 15 minuts (`DelaySeconds`), SQS reté el missatge ocult. Quan el temporitzador finalitza, el missatge passa a l'estat *Visible*.
4. **Processament de la Reserva:**
   - El worker extreu les dades del missatge (ID de reserva, usuari, pel·lícula, seient).
   - Genera el document del tiquet o el passi formal.
   - Puja l'arxiu al bucket privat S3 `yourticket-storage`.
   - Executa una instrucció `UPDATE reserves SET estat='disponible', ruta_entrada_s3='...' WHERE id=...` a la base de dades PostgreSQL d'Aiven.
   - Finalment, invoca `delete_message` a SQS per eliminar el missatge de la cua i evitar reprocessaments.
5. **Recepció al Frontend:** La pàgina "Mis Entradas" del client detecta que l'estat de la reserva ha canviat de `processant` a `disponible`, celebrant-ho a la pantalla i habilitant el botó de descàrrega i impressió del PDF amb el codi QR.

---

## 9. Catàleg Exhaustiu d'Evidències Tècniques i Captures de Pantalla

A continuació es detallen i transcriuen totes les evidències gràfiques i tècniques obtingudes durant el desplegament del projecte a AWS i Aiven:

```
+---------------------------------------------------------------------------------------------------+
| EVIDÈNCIA TÈCNICA 1: CONFIGURACIÓ DE ROL IAM PER A INSTÀNCIA EC2 (AWS CONSOLE)                    |
+---------------------------------------------------------------------------------------------------+
| • Pantalla: Consola d'AWS IAM -> Roles -> Crear Rol / Resumen de YourTicket-EC2-Role              |
| • Nom del Rol: YourTicket-EC2-Role                                                                |
| • ARN del Rol: arn:aws:iam::071025945362:role/YourTicket-EC2-Role                                |
| • ARN Perfil Instància: arn:aws:iam::071025945362:instance-profile/YourTicket-EC2-Role           |
| • Instància Vinculada: i-08a97d2dcc13a8e82 (YourTicket-Backend)                                   |
| • Polítiques Administrades: AmazonS3FullAccess, AmazonSQSFullAccess                              |
| • Trust Relationship:                                                                             |
|   { "Version": "2012-10-17", "Statement": [{ "Effect": "Allow",                                  |
|     "Principal": { "Service": "ec2.amazonaws.com" }, "Action": "sts:AssumeRole" }] }              |
+---------------------------------------------------------------------------------------------------+
```

```
+---------------------------------------------------------------------------------------------------+
| EVIDÈNCIA TÈCNICA 2: TERMINAL SSH I ENTORNS VIRTUALS A LA MÀQUINA EC2                            |
+---------------------------------------------------------------------------------------------------+
| • Host: ubuntu@ip-172-31-13-160:~/yourticket_api                                                  |
| • IP Privada: 172.31.13.160 | IP Pública: 15.237.251.126 -> Elastic IP fixa: 35.180.213.171      |
| • Comanda de paquets:                                                                             |
|   pip install fastapi uvicorn sqlalchemy psycopg2 boto3 python-dotenv                            |
| • Comanda d'arrencada Uvicorn:                                                                    |
|   (venv) ubuntu@ip-172-31-13-160:~/yourticket_api$ uvicorn main:app --host 0.0.0.0 --port 8000   |
| • Fitxers verificats a ~/yourticket_api:                                                          |
|   database.py, init_db.py, main.py, models.py, peliculas.json, s3_service.py, venv/               |
+---------------------------------------------------------------------------------------------------+
```

```
+---------------------------------------------------------------------------------------------------+
| EVIDÈNCIA TÈCNICA 3: LOGS D'UVICORN I RESOLUCIÓ DE RUTIS DEL CATÀLEG                              |
+---------------------------------------------------------------------------------------------------+
| • Mostra de logs d'accés en viu al port 8000:                                                     |
|   INFO: Started server process [1456]                                                             |
|   INFO: Waiting for application startup. Application startup complete.                           |
|   INFO: Uvicorn running on http://0.0.0.0:8000                                                    |
|   INFO: 84.88.181.18:61618 - "GET /peliculas HTTP/1.1" 404 Not Found (error corregit)           |
|   INFO: 84.88.181.18:58577 - "GET /peliculas HTTP/1.1" 200 OK                                     |
|   INFO: 54.165.180.154:37420 - "GET / HTTP/1.1" 200 OK                                            |
|   INFO: 84.88.181.18:65146 - "GET /peliculas HTTP/1.1" 200 OK                                     |
|   INFO: 84.88.181.18:64956 - "GET /peliculas HTTP/1.1" 200 OK                                     |
+---------------------------------------------------------------------------------------------------+
```

```
+---------------------------------------------------------------------------------------------------+
| EVIDÈNCIA TÈCNICA 4: CONFIGURACIÓ DEL BUCKET PRIVAT A AMAZON S3                                   |
+---------------------------------------------------------------------------------------------------+
| • Consola d'AWS S3 -> Buckets -> yourticket-storage                                              |
| • Regió AWS: eu-west-3 (Europa / París)                                                           |
| • Estat: Bucket privat amb bloqueig d'accés públic activat (Block all public access = Enabled)    |
| • Funció: Emmagatzematge aïllat de fotografies d'avatares d'usuaris, fotogrames de crítiques     |
|   i tiquets generats amb accés temporal mitjançant Presigned URLs (generar_url_signada).          |
+---------------------------------------------------------------------------------------------------+
```

```
+---------------------------------------------------------------------------------------------------+
| EVIDÈNCIA TÈCNICA 5: CONFIGURACIÓ DE LA CUA AMB RETARD A AMAZON SQS                               |
+---------------------------------------------------------------------------------------------------+
| • Consola d'AWS SQS -> Colas -> YourTicket-Entrades-Queue                                         |
| • Tipus: Cua Estàndard (Standard)                                                                 |
| • Retardo de entrega (Delivery Delay): 15 Minutos (exactament 900 segons)                         |
| • Tiempo de espera de visibilidad: 30 Segundos                                                    |
| • Periodo de retención del mensaje: 4 Días                                                        |
| • Mètrica observada: Els missatges queden emmagatzemats a "Mensajes retrasados" durant 900s       |
|   abans d'activar el processament del worker.                                                     |
+---------------------------------------------------------------------------------------------------+
```

```
+---------------------------------------------------------------------------------------------------+
| EVIDÈNCIA TÈCNICA 6: DESPLEGAMENT DEL FRONTEND A S3 STATIC WEB HOSTING I INTERFÍCIE WEB           |
+---------------------------------------------------------------------------------------------------+
| • URL Pública: http://yourticket-web-app.s3-website.eu-west-3.amazonaws.com/                      |
| • IP Elàstica API: http://35.180.213.171:8000                                                     |
| • Elements comprovats a les pantalles:                                                            |
|   1. Portada Cinema Boutique: Títol "El cine que te mueve", cartell destacat "El Padrino",        |
|      fitxa de qualificació 4.8, àudio Dolby Atmos 7.1.4 V.O.S.E., botó "Reservar Butaca ($14.50)". |
|   2. Cartellera Oficial: Filtres temàtics actius, visualització de 50 títols amb dades completes.  |
|   3. Pantalla de Login: "Accés de Membre - Iniciar Sessió", camps Nickname i Contrasenya, enllaç  |
|      a Registre, integració amb Aiven PostgreSQL.                                                 |
|   4. Mapa de Butaques 2D: Sala VIP de 10 seients (A1-A5, B1-B5), control de seients ocupats amb   |
|      candat i atenuador de llums interactiu.                                                      |
|   5. Bústia d'Entrades ("Mis Entradas"): Tiquet troquelat interactiu amb QR, canvi d'estat de     |
|      "Procesando" a "Disponible" i impressió directa.                                             |
+---------------------------------------------------------------------------------------------------+
```

---

## 10. Resum d'Incidències Trobades i Resolucions Aplicades

Durant el desenvolupament del projecte es van diagnosticar i resoldre amb èxit diverses problemàtiques tècniques:

| Problema / Incidència | Diagnòstic Tècnic | Solució Implementada |
|---|---|---|
| **Dialecte URL PostgreSQL** | SQLAlchemy rebutjava l'esquema d'URI `postgres://` proporcionat per defecte per Aiven. | Normalització dinàmica a `postgresql://` a `database.py` i utilització del driver `psycopg2-binary`. |
| **Incompatibilitat Passlib en Python 3.14** | La llibreria `passlib` intentava llegir la versió interna del mòdul `bcrypt` modern amb un patró regex obsolet, llançant una excepció fatal. | Substitució de `passlib` per crides natives directes al mòdul oficial `bcrypt`: `bcrypt.hashpw()` per crear hashes i `bcrypt.checkpw()` per validar logins. |
| **Pujada d'esquema i nova columna `foto_perfil_url`** | `Base.metadata.create_all()` no altera taules existents a la base de dades PostgreSQL quan s'afegeixen nous camps. | Execució d'una migració SQL directa a Aiven: `ALTER TABLE usuaris ADD COLUMN foto_perfil_url VARCHAR(512);`. |
| **Imatges trencades (Placeholders) a S3** | Inicialment, el backend desava la clau interna (`uploads/uuid.jpg`) a la base de dades; en rebre-la el frontend, el navegador la interpretava com una ruta relativa local i no podia carregar la imatge. | Separació de la pujada i la visualització: implementació de `generar_url_signada()` a `s3_service.py`, retornant Presigned URLs d'S3 amb validesa d'una hora a cada endpoint de lectura. |
| **Errors 404 Not Found a `/peliculas/{id}`** | El frontend sol·licitava el detall d'una pel·lícula concreta i l'API només disposava del llistat global `/peliculas`. | Implementació de l'endpoint individual `GET /peliculas/{pelicula_id}` a FastAPI i normalització del JSON amb claus en anglès per als components de React. |
| **Error de permisos privilegiats (Errno 13 al port 80)** | L'usuari no root `ubuntu` a la instància EC2 no pot obrir per defecte sockets per sota del port 1024. | Configuració estàndard del servei Uvicorn al port `8000` i configuració de seguretat del Security Group d'AWS per permetre trànsit TCP al port 8000. |
| **Missatges no visibles a la cua SQS** | El paràmetre `DelaySeconds=900` mantenia els missatges ocults com a "retrasats", donant la impressió que la cua estava buida en fer proves curtes. | Monitoratge a la consola d'AWS a la secció específica de "Mensajes retrasados" i ús d'un temporitzador ajustat a 60 segons durant els tests d'integració ràpids. |

---

## 11. Conclusions i Valoració Final

El projecte **YourTicket** demostra com un exercici acadèmic teòric de gestió d'accés a S3 i cues SQS es pot fer evolucionar amb èxit cap a una **arquitectura cloud resilient, escalable i modular de nivell professional**:

1. **Compliment Estricte dels Requeriments:** S'ha complert tant l'enunciat bàsic com tots els punts extra (pujada directa d'imatges des del navegador a S3, control d'accés i seguretat amb IAM Roles sense claus hardcoded, aforament estricte de 10 seients lliure de doble reserva, autenticació d'usuaris amb contrasenyes xifrades i cua SQS amb retard per al processament diferit d'entrades).
2. **Desacoblament i Alta Disponibilitat:** La separació entre la interfície d'usuari (S3 Static Hosting), el servidor d'API (EC2 + FastAPI), el magatzem multimèdia (S3 privat amb Presigned URLs), la missatgeria asíncrona (Amazon SQS) i la persistència de dades (Aiven PostgreSQL) garanteix un desacoblament total entre capes.
3. **Excel·lència d'UX/UI en el Frontend:** Lluny d'un formulari bàsic, el frontend desenvolupat ofereix una experiència immersiva de sala de cinema boutique, amb temes clar/fosc, interactius 2D amb atenuació de sala i gestió visual del cicle de vida dels tiquets.
