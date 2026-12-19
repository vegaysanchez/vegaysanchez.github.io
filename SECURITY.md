# Política de Seguridad Zero-Trust, Soberanía de Datos y Confidencialidad B2B

> **Vega y Sánchez Consultores S.A.C. (RUC 20536779320)**  
> *Área de Arquitectura de Software y Seguridad de la Información — SGAF-V&S v5.14.0 Master Enterprise*

---

## 1. Compromiso de Confidencialidad Patrimonial (Ley N° 29733, Ley N° 29783 & NDA Corporativos)

En **Vega y Sánchez Consultores S.A.C.**, la reserva tributaria, contable, patrimonial y de propiedad intelectual en proyectos industriales, mineros, bancarios y estatales opera bajo arquitectura **Zero-Trust**.

### Pilares Criptográficos y Operativos v5.14.0:
1. **Segregación Dual-Repo (Cero Exposición de Propiedad Intelectual):** Los motores algorítmicos y tributarios en Python residen exclusivamente en infraestructura privada controlada; el portal comercial público se despliega desde una rama huérfana auditada automáticamente con cero archivos de código backend y cero literales confidenciales de clientes en el código fuente, publicada mediante commits firmados criptográficamente con llave SSH bajo el correo corporativo verificado de TI (`sistemas@vegaysanchez.com`) y custodiada por el hook local soberano `.git/hooks/pre-push` (`tools/install_git_hooks.py`, bloqueo estricto de `.github/workflows` y **49 pruebas rápidas locales** previas al push).
2. **Terminal de Campo Bloqueada con Doble Llave (`AES-256-GCM` + `RSA-OAEP-2048` Escrow):** El colector móvil `campo.html` v5.14.0 permanece bloqueado para terceros, exige credencial firmada `HMAC-SHA256` con expiración automática, firma digital de confidencialidad NDA (**Ley N° 29733 / D.S. N° 016-2024-JUS**) + SST/EPP (**Ley N° 29783**), conteo ciego (*Blind Count*) y cifrado autenticado $O(1)$ en `IndexedDB`. Por defecto exporta contenedores `.vyspack` segmentados/delta (`SGAF-VYSPACK-V50-SEG`) exclusivamente en modo **Escrow RSA-2048/OAEP puro** (omitiendo `pin_envelope`, salvo activación explícita *opt-in* con passphrase de respaldo `>= 12` caracteres).
3. **Cadena Criptográfica Anti-Fraude (`SHA-256 Hash-Chaining` + Huella Forense de Entregables V2/V3):** Cada captura en campo enlaza el resumen criptográfico del registro previo (`RECORD_RECTIFIED`, `DELTA_OUT_OF_ORDER_ACCEPTED`), mientras el motor de informes V2/V3 sella la huella `SHA-256` de los libros fuente en Excel `Control Calidad SGAF`, Word y PDF, aislando los borradores internos y checklists dentro de `Uso_Interno_VS/` fuera del ZIP remitido al cliente.
4. **Bóveda Anti-Ransomware (`.vysvault`) y Anonimización (`HMAC-SHA256`):** Los expedientes locales se custodian cifrados con `AES-256-GCM` + `PBKDF2-HMAC-SHA256` (300,000 iteraciones) y validación estricta anti-*Path-Traversal*.
5. **Hardening Hub Local, Respaldo Escrow `.vyskey` y Logs Sin Datos Confidenciales:** El Hub de Brigadas restringe `CORS` + preflight PNA exclusivamente a las rutas de captura de campo (`FIELD_CORS_PATHS`) con soporte completo IPv6 (`[host]`), protege `/api/v1/local-bootstrap` con `Cache-Control: no-store` y validación de `Host`/`Origin`/`Sec-Fetch-Site` contra DNS rebinding, desactiva `openapi_url` en producción (`openapi_url=None`), usa RUC neutral `20000000001` en conciliaciones sin RUC explícito, y registra trazas técnicas rotativas locales en Studio Desktop (`%LOCALAPPDATA%\SGAF_Studio\logs\`) sin volcar datos de clientes. Las llaves maestras Escrow de proyecto (`RSA-2048` + secreto `HMAC`) se respaldan cifradas en `.vyskey` (`AES-256-GCM` + `PBKDF2` 300k iter., límite anti-DoS `100k–1M`).

---

## 2. Versiones Soportadas

| Componente | Versión | Estado de Soporte |
| :--- | :--- | :--- |
| **SGAF-V&S Core & Studio Desktop Master Enterprise** | `v5.14.x` | :white_check_mark: Soporte Activo (Actual) |
| **SGAF Field Hub (`https://127.0.0.1:8765`) & PWA `campo.html`** | `v5.14.x` | :white_check_mark: Soporte Activo (Actual) |
| **Portal Comercial B2B & Demo Sandbox (`dashboard.html`)** | `v5.14.x` | :white_check_mark: Soporte Activo (Actual) |
| **Versiones Anteriores (`<= v5.13.x`)** | `<= v5.13.x` | :warning: Migrado a `v5.14.0` |

---

## 3. Reporte Responsable de Vulnerabilidades

* **Canal Oficial:** [gvega@vegaysanchez.com](mailto:gvega@vegaysanchez.com) con asunto `[SEGURIDAD SGAF] - Reporte Técnico`.
* **SLA de Respuesta:** Confirmación en un máximo de **24 a 48 horas hábiles**.
