# Expert Showcase

A Django platform that connects urban-planning experts with companies: experts build a public profile and CV, companies publish job opportunities and showcase their works, and applications are tracked end to end.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-5.2-092E20?logo=django&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![WeasyPrint](https://img.shields.io/badge/PDF-WeasyPrint-orange)
![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)

## Features

- **Role-based accounts** — custom user model with Expert, Company and Admin roles; registration creates the matching profile.
- **Expert profiles** — unique public ID (`OX-XXXXXX`), bio, contact links, skills, availability, rates, certification status and profile view counter; avatar upload with a DiceBear fallback.
- **CV builder** — education, experience, accreditations/certifications, languages, publications and awards, with **PDF export** (WeasyPrint).
- **Job board** — companies create, update and close job posts; experts apply and follow their applications; companies review applicants and update application status.
- **Expert search** — public search across expert profiles.
- **Company works** — portfolio of works carried out by a company.
- **Dashboards** — separate dashboards for experts, companies and admins.

A detailed feature checklist is in [IMPLEMENTED_FEATURES.md](IMPLEMENTED_FEATURES.md).

## Architecture

| App | Models | Responsibility |
|---|---|---|
| `config/` | — | Settings, root URLs, WSGI |
| `users/` | `User` | Custom user model and roles |
| `experts/` | `Expert`, `Education`, `Accreditation`, `Experience`, `Language`, `Publication`, `Award` | Expert profiles and CV components |
| `projects/` | `Project` | Home, auth views, dashboards, CV generator, search |
| `jobs/` | `JobType`, `JobPost`, `JobApplication`, `CompanyWork` | Job board, applications, company works |
| `templates/` | — | Django templates (server-rendered UI) |
| `presentation/` | — | LaTeX (Beamer) presentation of the project |

## Main routes

| Route | Description |
|---|---|
| `/` | Home page |
| `/login/`, `/register/`, `/logout/` | Authentication |
| `/dashboard/` | Role-specific dashboard |
| `/expert/<oxid>/` | Public expert profile |
| `/expert/<oxid>/cv/` | Expert CV |
| `/cv-generator/`, `/cv-generator/download-pdf/` | CV builder and PDF download |
| `/cv/<section>/add/`, `/cv/<section>/<id>/delete/` | Manage education, experience, certifications, languages, publications, awards |
| `/search/`, `/experts/` | Expert search (public) |
| `/job-board/` | Job board |
| `/jobs/create/`, `/jobs/<id>/`, `/jobs/<id>/apply/`, `/jobs/<id>/applicants/` | Job posts and applications |
| `/my-jobs/`, `/my-applications/` | A company's jobs / an expert's applications |
| `/companies/<id>/works/` | Company works |
| `/admin/` | Django admin |

## Getting started

```bash
git clone https://github.com/Code-Growth-Alive/Expert-Showcase.git
cd Expert-Showcase
python3 -m venv env
source env/bin/activate
pip install -r requirements.txt
```

WeasyPrint needs the Pango system libraries (for example `sudo apt install libpango-1.0-0 libpangoft2-1.0-0` on Debian/Ubuntu).

Configuration is read from environment variables (see [.env.example](.env.example)):

| Variable | Default | Purpose |
|---|---|---|
| `DJANGO_SECRET_KEY` | insecure dev key | Secret key — **set it in production** |
| `DJANGO_DEBUG` | `True` | Set to `False` in production |
| `DJANGO_ALLOWED_HOSTS` | empty | Comma-separated host names |

```bash
export DJANGO_SECRET_KEY="change-me"
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Open <http://127.0.0.1:8000/>.

## Deployment

`passenger_wsgi.py` is provided for Passenger-based hosting (cPanel). It expects a virtualenv at `~/Projets/Expert-Showcase/env`.

## License

Released under the [GNU General Public License v3.0](LICENSE). © Code Growth Alive.
