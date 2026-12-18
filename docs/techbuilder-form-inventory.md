# TechBuilder page and form inventory

> **Construction Saathi Android is English-only.** Use English for navigation, labels, help text, validation, and system messages. Labels captured in another locale use their English equivalents from the TechBuilder source. Preserve names, notes, and other user-entered data as entered.

## Page index

**231 pages and routed states · 80 unique forms · 57 entry/preference forms · 23 search/filter forms.** Each visible role-specific URL or dynamic route pattern counts once. Data records that reuse a pattern and same-URL dialogs count under their page.

**Access** O Owner · M Site Manager · A Accountant · S Supervisor · D Driver · W Worker. Public pages are unauthenticated. Platform Admin uses a separate login. All six tenant roles share the account flow.

**Evidence** B rendered in a signed-in or public browser session on the deployment · L confirmed in a browser using the isolated local fixture · S confirmed from checked-out source. Section counts include visible content groups, tabs and routed section controls, with repeated record rows excluded. Counts on a page cover reachable input states on that URL and reuse IDs across mounts.

### Public and shared account flows

#### Account & onboarding

| Page / exact heading                        | Access      | TechBuilder URL                                                                       | Sections | Entry / filter forms | Evidence |
| ------------------------------------------- | ----------- | ------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Change password](#page-change-password)    | O M A S D W | [/change-password](https://techbuilder.pooniya.com/change-password)                   |        1 |                1 / 0 | L        |
| [Delete Your Account](#page-delete-account) | Public      | [/delete-account](https://techbuilder.pooniya.com/delete-account)                     |        4 |                0 / 0 | B        |
| [Login](#page-login)                        | Public      | [/login](https://techbuilder.pooniya.com/login)                                       |        3 |                1 / 0 | B        |
| [Get started](#page-onboarding)             | O M A S D W | [/onboarding?next=%2Fowner](https://techbuilder.pooniya.com/onboarding?next=%2Fowner) |        1 |                0 / 0 | B        |

#### Docs

| Page / exact heading                                    | Access | TechBuilder URL                                                                           | Sections | Entry / filter forms | Evidence |
| ------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Help & guides](#page-docs)                             | Public | [/docs](https://techbuilder.pooniya.com/docs)                                             |        8 |                0 / 0 | B        |
| [Frequently asked questions](#page-docs-faq)            | Public | [/docs/faq](https://techbuilder.pooniya.com/docs/faq)                                     |        8 |                0 / 0 | B        |
| [Getting started](#page-docs-getting-started)           | Public | [/docs/getting-started](https://techbuilder.pooniya.com/docs/getting-started)             |        6 |                0 / 0 | B        |
| [Glossary](#page-docs-glossary)                         | Public | [/docs/glossary](https://techbuilder.pooniya.com/docs/glossary)                           |        0 |                0 / 0 | B        |
| [Install it on your phone](#page-docs-install)          | Public | [/docs/install](https://techbuilder.pooniya.com/docs/install)                             |        5 |                0 / 0 | B        |
| [The six roles](#page-docs-roles)                       | Public | [/docs/roles](https://techbuilder.pooniya.com/docs/roles)                                 |        7 |                0 / 0 | B        |
| [Approvals and requests](#page-docs-features-approvals) | Public | [/docs/features/approvals](https://techbuilder.pooniya.com/docs/features/approvals)       |        2 |                0 / 0 | B        |
| [Complaints](#page-docs-features-complaints)            | Public | [/docs/features/complaints](https://techbuilder.pooniya.com/docs/features/complaints)     |        1 |                0 / 0 | B        |
| [Fleet and vehicles](#page-docs-features-fleet)         | Public | [/docs/features/fleet](https://techbuilder.pooniya.com/docs/features/fleet)               |        2 |                0 / 0 | B        |
| [Fuel](#page-docs-features-fuel)                        | Public | [/docs/features/fuel](https://techbuilder.pooniya.com/docs/features/fuel)                 |        2 |                0 / 0 | B        |
| [Money and khata](#page-docs-features-khata)            | Public | [/docs/features/khata](https://techbuilder.pooniya.com/docs/features/khata)               |        2 |                0 / 0 | B        |
| [Materials](#page-docs-features-materials)              | Public | [/docs/features/materials](https://techbuilder.pooniya.com/docs/features/materials)       |        2 |                0 / 0 | B        |
| [People and crews](#page-docs-features-people)          | Public | [/docs/features/people](https://techbuilder.pooniya.com/docs/features/people)             |        3 |                0 / 0 | B        |
| [Daily progress reports](#page-docs-features-progress)  | Public | [/docs/features/progress](https://techbuilder.pooniya.com/docs/features/progress)         |        2 |                0 / 0 | B        |
| [Vendors and udhaar](#page-docs-features-vendors)       | Public | [/docs/features/vendors](https://techbuilder.pooniya.com/docs/features/vendors)           |        1 |                0 / 0 | B        |
| [The two-tick rule](#page-docs-features-verification)   | Public | [/docs/features/verification](https://techbuilder.pooniya.com/docs/features/verification) |        1 |                0 / 0 | B        |
| [Accountant](#page-docs-roles-accountant)               | Public | [/docs/roles/accountant](https://techbuilder.pooniya.com/docs/roles/accountant)           |        4 |                0 / 0 | B        |
| [Driver](#page-docs-roles-driver)                       | Public | [/docs/roles/driver](https://techbuilder.pooniya.com/docs/roles/driver)                   |        4 |                0 / 0 | B        |
| [Owner](#page-docs-roles-owner)                         | Public | [/docs/roles/owner](https://techbuilder.pooniya.com/docs/roles/owner)                     |       10 |                0 / 0 | B        |
| [Site Manager](#page-docs-roles-site-manager)           | Public | [/docs/roles/site-manager](https://techbuilder.pooniya.com/docs/roles/site-manager)       |        8 |                0 / 0 | B        |
| [Supervisor (Mistri)](#page-docs-roles-supervisor)      | Public | [/docs/roles/supervisor](https://techbuilder.pooniya.com/docs/roles/supervisor)           |        6 |                0 / 0 | B        |
| [Worker](#page-docs-roles-worker)                       | Public | [/docs/roles/worker](https://techbuilder.pooniya.com/docs/roles/worker)                   |        3 |                0 / 0 | B        |

#### Public website

| Page / exact heading                                  | Access | TechBuilder URL                                             | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------------- | ------ | ----------------------------------------------------------- | -------: | -------------------: | -------- |
| [Construction Saathi](#page-public-home)              | Public | [/](https://techbuilder.pooniya.com/)                       |       13 |                0 / 0 | B        |
| [Talk to us](#page-contact)                           | Public | [/contact](https://techbuilder.pooniya.com/contact)         |        2 |                0 / 0 | B        |
| [Download](#page-download)                            | Public | [/download](https://techbuilder.pooniya.com/download)       |       10 |                0 / 0 | B        |
| [Everything Construction Saathi does](#page-features) | Public | [/features](https://techbuilder.pooniya.com/features)       |       13 |                0 / 0 | B        |
| [Get started](#page-get-started)                      | Public | [/get-started](https://techbuilder.pooniya.com/get-started) |        2 |                1 / 0 | B        |
| [Privacy Policy](#page-privacy)                       | Public | [/privacy](https://techbuilder.pooniya.com/privacy)         |        8 |                0 / 0 | B        |
| [What’s coming next](#page-roadmap)                   | Public | [/roadmap](https://techbuilder.pooniya.com/roadmap)         |        0 |                0 / 0 | B        |
| [Terms and Conditions](#page-terms)                   | Public | [/terms](https://techbuilder.pooniya.com/terms)             |       11 |                0 / 0 | B        |

#### System

| Page / exact heading                                   | Access | TechBuilder URL                                             | Sections | Entry / filter forms | Evidence |
| ------------------------------------------------------ | ------ | ----------------------------------------------------------- | -------: | -------------------: | -------- |
| [We’re making a small improvement.](#page-maintenance) | Public | [/maintenance](https://techbuilder.pooniya.com/maintenance) |        1 |                0 / 0 | B        |
| [No internet](#page-offline)                           | Public | [/~offline](https://techbuilder.pooniya.com/~offline)       |        1 |                0 / 0 | B        |

### Platform Admin

#### Company administration

| Page / exact heading                        | Access         | TechBuilder URL                                               | Sections | Entry / filter forms | Evidence |
| ------------------------------------------- | -------------- | ------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Platform admin](#page-admin)               | Platform Admin | [Open](https://techbuilder.pooniya.com/admin) · local fixture |        4 |                2 / 1 | L        |
| [Platform admin sign-in](#page-admin-login) | Platform Admin | [/admin/login](https://techbuilder.pooniya.com/admin/login)   |        1 |                1 / 0 | B        |

### Owner

#### Complaints

| Page / exact heading                 | Access | TechBuilder URL                                                       | Sections | Entry / filter forms | Evidence |
| ------------------------------------ | ------ | --------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Complaints](#page-owner-complaints) | O      | [/owner/complaints](https://techbuilder.pooniya.com/owner/complaints) |        2 |                0 / 1 | B        |

#### Fleet

| Page / exact heading                                                 | Access | TechBuilder URL                                                                                                                                     | Sections | Entry / filter forms | Evidence |
| -------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Fleet](#page-owner-fleet)                                           | O      | [/owner/fleet](https://techbuilder.pooniya.com/owner/fleet)                                                                                         |        5 |                0 / 0 | B        |
| [Vehicle details (registration and name)](#page-owner-fleet-id)      | O      | [/owner/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457](https://techbuilder.pooniya.com/owner/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457)               |        9 |                6 / 0 | B        |
| [Add a vehicle](#page-owner-fleet-add-vehicle)                       | O      | [/owner/fleet/add-vehicle](https://techbuilder.pooniya.com/owner/fleet/add-vehicle)                                                                 |        7 |                7 / 0 | B        |
| [Upcoming](#page-owner-fleet-reminders)                              | O      | [/owner/fleet/reminders](https://techbuilder.pooniya.com/owner/fleet/reminders)                                                                     |        1 |                6 / 1 | B        |
| [Vehicle types](#page-owner-fleet-types)                             | O      | [/owner/fleet/types](https://techbuilder.pooniya.com/owner/fleet/types)                                                                             |        1 |                7 / 0 | B        |
| [Vehicle change requests](#page-owner-fleet-vehicle-change-requests) | O      | [/owner/fleet/vehicle-change-requests](https://techbuilder.pooniya.com/owner/fleet/vehicle-change-requests)                                         |        7 |                6 / 1 | B        |
| [Driver details (driver name)](#page-owner-fleet-driver-id)          | O      | [/owner/fleet/driver/01a02daa-bf01-77da-b676-07441a031010](https://techbuilder.pooniya.com/owner/fleet/driver/01a02daa-bf01-77da-b676-07441a031010) |        5 |                0 / 0 | B        |

#### Fuel

| Page / exact heading                                     | Access | TechBuilder URL                                                                   | Sections | Entry / filter forms | Evidence |
| -------------------------------------------------------- | ------ | --------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Fuel](#page-owner-fuel)                                 | O      | [/owner/fuel](https://techbuilder.pooniya.com/owner/fuel)                         |       15 |                0 / 1 | B        |
| [Vehicle analysis](#page-owner-fuel-analysis)            | O      | [/owner/fuel/analysis](https://techbuilder.pooniya.com/owner/fuel/analysis)       |        1 |                0 / 1 | B        |
| [Buy fuel stock](#page-owner-fuel-buy)                   | O      | [/owner/fuel/buy](https://techbuilder.pooniya.com/owner/fuel/buy)                 |        1 |                1 / 0 | B        |
| [Log a fuel fill](#page-owner-fuel-entry)                | O      | [/owner/fuel/entry](https://techbuilder.pooniya.com/owner/fuel/entry)             |        3 |                1 / 1 | B        |
| [Driver fills](#page-owner-fuel-fills)                   | O      | [/owner/fuel/fills](https://techbuilder.pooniya.com/owner/fuel/fills)             |        2 |                0 / 0 | B        |
| [Match flags](#page-owner-fuel-flags)                    | O      | [/owner/fuel/flags](https://techbuilder.pooniya.com/owner/fuel/flags)             |        1 |                0 / 1 | B        |
| [Issuances](#page-owner-fuel-issuances)                  | O      | [/owner/fuel/issuances](https://techbuilder.pooniya.com/owner/fuel/issuances)     |        1 |                0 / 1 | B        |
| [Issue to vehicle](#page-owner-fuel-issue)               | O      | [/owner/fuel/issue](https://techbuilder.pooniya.com/owner/fuel/issue)             |        1 |                1 / 0 | B        |
| [Purchases](#page-owner-fuel-purchases)                  | O      | [/owner/fuel/purchases](https://techbuilder.pooniya.com/owner/fuel/purchases)     |        1 |                0 / 1 | B        |
| [Vehicle today — day-wise](#page-owner-fuel-vehicle-day) | O      | [/owner/fuel/vehicle-day](https://techbuilder.pooniya.com/owner/fuel/vehicle-day) |        1 |                0 / 1 | B        |

#### Gallery

| Page / exact heading                 | Access | TechBuilder URL                                                 | Sections | Entry / filter forms | Evidence |
| ------------------------------------ | ------ | --------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Photo gallery](#page-owner-gallery) | O      | [/owner/gallery](https://techbuilder.pooniya.com/owner/gallery) |        1 |                0 / 1 | B        |

#### Home

| Page / exact heading | Access | TechBuilder URL                                 | Sections | Entry / filter forms | Evidence |
| -------------------- | ------ | ----------------------------------------------- | -------: | -------------------: | -------- |
| [Home](#page-owner)  | O      | [/owner](https://techbuilder.pooniya.com/owner) |       19 |                0 / 0 | B        |

#### Materials

| Page / exact heading                              | Access | TechBuilder URL                                                                     | Sections | Entry / filter forms | Evidence |
| ------------------------------------------------- | ------ | ----------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Materials](#page-owner-materials)                | O      | [/owner/materials](https://techbuilder.pooniya.com/owner/materials)                 |        4 |                0 / 0 | B        |
| [Material entry](#page-owner-materials-entry)     | O      | [/owner/materials/entry](https://techbuilder.pooniya.com/owner/materials/entry)     |        2 |                1 / 1 | B        |
| [Material history](#page-owner-materials-history) | O      | [/owner/materials/history](https://techbuilder.pooniya.com/owner/materials/history) |        2 |                0 / 1 | B        |
| [Material types](#page-owner-materials-types)     | O      | [/owner/materials/types](https://techbuilder.pooniya.com/owner/materials/types)     |        1 |                2 / 0 | B        |

#### My Khata

| Page / exact heading                                          | Access | TechBuilder URL                                                                                                                                                       | Sections | Entry / filter forms | Evidence |
| ------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Khata](#page-owner-khata)                                    | O      | [/owner/khata](https://techbuilder.pooniya.com/owner/khata)                                                                                                           |       10 |                0 / 1 | B        |
| [Approvals](#page-owner-khata-approvals)                      | O      | [/owner/khata/approvals](https://techbuilder.pooniya.com/owner/khata/approvals)                                                                                       |        1 |                1 / 2 | B        |
| [Expense entry](#page-owner-khata-expense)                    | O      | [/owner/khata/expense](https://techbuilder.pooniya.com/owner/khata/expense)                                                                                           |        4 |                0 / 1 | B        |
| [Give money (work cash)](#page-owner-khata-give)              | O      | [/owner/khata/give](https://techbuilder.pooniya.com/owner/khata/give)                                                                                                 |        1 |                1 / 2 | B        |
| [Receive money (work cash)](#page-owner-khata-receive)        | O      | [/owner/khata/receive](https://techbuilder.pooniya.com/owner/khata/receive)                                                                                           |        1 |                1 / 2 | B        |
| [Who holds what](#page-owner-khata-rollup)                    | O      | [/owner/khata/rollup](https://techbuilder.pooniya.com/owner/khata/rollup)                                                                                             |        1 |                0 / 1 | B        |
| [Give salary](#page-owner-khata-salary)                       | O      | [/owner/khata/salary](https://techbuilder.pooniya.com/owner/khata/salary)                                                                                             |        1 |                1 / 2 | B        |
| [Vendors](#page-owner-khata-vendors)                          | O      | [/owner/khata/vendors](https://techbuilder.pooniya.com/owner/khata/vendors)                                                                                           |        4 |                0 / 1 | B        |
| [Expense](#page-owner-khata-expense-form)                     | O      | [/owner/khata/expense/form](https://techbuilder.pooniya.com/owner/khata/expense/form)                                                                                 |        1 |                1 / 1 | B        |
| [Ramdev kirana](#page-owner-khata-vendors-vendorid)           | O      | [/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87](https://techbuilder.pooniya.com/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87)                 |        2 |                0 / 1 | B        |
| [Add vendor](#page-owner-khata-vendors-add)                   | O      | [/owner/khata/vendors/add](https://techbuilder.pooniya.com/owner/khata/vendors/add)                                                                                   |        2 |                1 / 1 | B        |
| [Record a payment](#page-owner-khata-vendors-pay)             | O      | [/owner/khata/vendors/pay](https://techbuilder.pooniya.com/owner/khata/vendors/pay)                                                                                   |        2 |                1 / 1 | B        |
| [Payment history](#page-owner-khata-vendors-vendorid-history) | O      | [/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history](https://techbuilder.pooniya.com/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history) |        4 |                0 / 1 | B        |
| [Record a payment](#page-owner-khata-vendors-vendorid-pay)    | O      | [/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay](https://techbuilder.pooniya.com/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay)         |        2 |                1 / 1 | B        |

#### Notifications

| Page / exact heading                       | Access | TechBuilder URL                                                             | Sections | Entry / filter forms | Evidence |
| ------------------------------------------ | ------ | --------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Notifications](#page-owner-notifications) | O      | [/owner/notifications](https://techbuilder.pooniya.com/owner/notifications) |        2 |                0 / 1 | B        |

#### People

| Page / exact heading                                   | Access | TechBuilder URL                                                                                                                         | Sections | Entry / filter forms | Evidence |
| ------------------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [People](#page-owner-people)                           | O      | [/owner/people](https://techbuilder.pooniya.com/owner/people)                                                                           |        3 |                0 / 0 | B        |
| [Person details (person name)](#page-owner-people-id)  | O      | [/owner/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb](https://techbuilder.pooniya.com/owner/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb) |        7 |                2 / 1 | B        |
| [Add member](#page-owner-people-add-member)            | O      | [/owner/people/add-member](https://techbuilder.pooniya.com/owner/people/add-member)                                                     |        4 |                3 / 1 | B        |
| [Site team ID cards](#page-owner-people-labour-master) | O      | [/owner/people/labour-master](https://techbuilder.pooniya.com/owner/people/labour-master)                                               |        3 |                2 / 1 | B        |
| [Logins](#page-owner-people-logins)                    | O      | [/owner/people/logins](https://techbuilder.pooniya.com/owner/people/logins)                                                             |        5 |                3 / 2 | B        |

#### Profile

| Page / exact heading           | Access | TechBuilder URL                                                 | Sections | Entry / filter forms | Evidence |
| ------------------------------ | ------ | --------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Profile](#page-owner-profile) | O      | [/owner/profile](https://techbuilder.pooniya.com/owner/profile) |        2 |                1 / 0 | B        |

#### Progress

| Page / exact heading                                | Access | TechBuilder URL                                                                     | Sections | Entry / filter forms | Evidence |
| --------------------------------------------------- | ------ | ----------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Progress](#page-owner-progress)                    | O      | [/owner/progress](https://techbuilder.pooniya.com/owner/progress)                   |        4 |                0 / 1 | B        |
| [Material entry](#page-owner-progress-material)     | O      | [/owner/progress/material](https://techbuilder.pooniya.com/owner/progress/material) |        1 |                1 / 2 | B        |
| [Site progress report](#page-owner-progress-report) | O      | [/owner/progress/report](https://techbuilder.pooniya.com/owner/progress/report)     |        4 |                1 / 0 | B        |

#### Settings

| Page / exact heading                                  | Access | TechBuilder URL                                                                           | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Settings](#page-owner-settings)                      | O      | [/owner/settings](https://techbuilder.pooniya.com/owner/settings)                         |        4 |                3 / 0 | B        |
| [Create a new site](#page-owner-settings-create-site) | O      | [/owner/settings/create-site](https://techbuilder.pooniya.com/owner/settings/create-site) |        2 |                1 / 0 | B        |

#### Sites

| Page / exact heading                                      | Access | TechBuilder URL                                                                                                                       | Sections | Entry / filter forms | Evidence |
| --------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Sites](#page-owner-sites)                                | O      | [/owner/sites](https://techbuilder.pooniya.com/owner/sites)                                                                           |        1 |                0 / 0 | B        |
| [Site details (site name and code)](#page-owner-sites-id) | O      | [/owner/sites/01a02a62-0b29-73bb-b670-5c32e13089be](https://techbuilder.pooniya.com/owner/sites/01a02a62-0b29-73bb-b670-5c32e13089be) |        6 |                1 / 1 | B        |

### Site Manager

#### Complaints

| Page / exact heading                        | Access | TechBuilder URL                                                                     | Sections | Entry / filter forms | Evidence |
| ------------------------------------------- | ------ | ----------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Complaints](#page-site-manager-complaints) | M      | [/site-manager/complaints](https://techbuilder.pooniya.com/site-manager/complaints) |        3 |                1 / 1 | B        |

#### Fleet

| Page / exact heading                                                        | Access | TechBuilder URL                                                                                                                                                   | Sections | Entry / filter forms | Evidence |
| --------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Fleet](#page-site-manager-fleet)                                           | M      | [/site-manager/fleet](https://techbuilder.pooniya.com/site-manager/fleet)                                                                                         |        6 |                0 / 0 | B        |
| [Vehicle details (registration and name)](#page-site-manager-fleet-id)      | M      | [/site-manager/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457](https://techbuilder.pooniya.com/site-manager/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457)               |        9 |                6 / 0 | B        |
| [Add a vehicle](#page-site-manager-fleet-add-vehicle)                       | M      | [/site-manager/fleet/add-vehicle](https://techbuilder.pooniya.com/site-manager/fleet/add-vehicle)                                                                 |        7 |                7 / 0 | B        |
| [Requests](#page-site-manager-fleet-my-requests)                            | M      | [/site-manager/fleet/my-requests](https://techbuilder.pooniya.com/site-manager/fleet/my-requests)                                                                 |        1 |                7 / 0 | B        |
| [Upcoming](#page-site-manager-fleet-reminders)                              | M      | [/site-manager/fleet/reminders](https://techbuilder.pooniya.com/site-manager/fleet/reminders)                                                                     |        1 |                6 / 1 | B        |
| [Vehicle types](#page-site-manager-fleet-types)                             | M      | [/site-manager/fleet/types](https://techbuilder.pooniya.com/site-manager/fleet/types)                                                                             |        1 |                7 / 0 | B        |
| [Vehicle change requests](#page-site-manager-fleet-vehicle-change-requests) | M      | [/site-manager/fleet/vehicle-change-requests](https://techbuilder.pooniya.com/site-manager/fleet/vehicle-change-requests)                                         |        7 |                6 / 1 | B        |
| [Driver details (driver name)](#page-site-manager-fleet-driver-id)          | M      | [/site-manager/fleet/driver/01a02daa-bf01-77da-b676-07441a031010](https://techbuilder.pooniya.com/site-manager/fleet/driver/01a02daa-bf01-77da-b676-07441a031010) |        5 |                0 / 0 | B        |

#### Fuel

| Page / exact heading                                            | Access | TechBuilder URL                                                                                 | Sections | Entry / filter forms | Evidence |
| --------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Fuel](#page-site-manager-fuel)                                 | M      | [/site-manager/fuel](https://techbuilder.pooniya.com/site-manager/fuel)                         |       14 |                0 / 1 | B        |
| [Vehicle analysis](#page-site-manager-fuel-analysis)            | M      | [/site-manager/fuel/analysis](https://techbuilder.pooniya.com/site-manager/fuel/analysis)       |        2 |                0 / 1 | B        |
| [Buy fuel stock](#page-site-manager-fuel-buy)                   | M      | [/site-manager/fuel/buy](https://techbuilder.pooniya.com/site-manager/fuel/buy)                 |        1 |                1 / 0 | B        |
| [Log a fuel fill](#page-site-manager-fuel-entry)                | M      | [/site-manager/fuel/entry](https://techbuilder.pooniya.com/site-manager/fuel/entry)             |        3 |                1 / 1 | B        |
| [Driver fills](#page-site-manager-fuel-fills)                   | M      | [/site-manager/fuel/fills](https://techbuilder.pooniya.com/site-manager/fuel/fills)             |        2 |                1 / 0 | B        |
| [Match flags](#page-site-manager-fuel-flags)                    | M      | [/site-manager/fuel/flags](https://techbuilder.pooniya.com/site-manager/fuel/flags)             |        1 |                0 / 1 | B        |
| [Issuances](#page-site-manager-fuel-issuances)                  | M      | [/site-manager/fuel/issuances](https://techbuilder.pooniya.com/site-manager/fuel/issuances)     |        1 |                0 / 1 | B        |
| [Issue to vehicle](#page-site-manager-fuel-issue)               | M      | [/site-manager/fuel/issue](https://techbuilder.pooniya.com/site-manager/fuel/issue)             |        1 |                1 / 0 | B        |
| [Purchases](#page-site-manager-fuel-purchases)                  | M      | [/site-manager/fuel/purchases](https://techbuilder.pooniya.com/site-manager/fuel/purchases)     |        1 |                0 / 1 | B        |
| [Vehicle today — day-wise](#page-site-manager-fuel-vehicle-day) | M      | [/site-manager/fuel/vehicle-day](https://techbuilder.pooniya.com/site-manager/fuel/vehicle-day) |        1 |                0 / 1 | B        |

#### Gallery

| Page / exact heading                        | Access | TechBuilder URL                                                               | Sections | Entry / filter forms | Evidence |
| ------------------------------------------- | ------ | ----------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Photo gallery](#page-site-manager-gallery) | M      | [/site-manager/gallery](https://techbuilder.pooniya.com/site-manager/gallery) |        1 |                0 / 1 | B        |

#### Home

| Page / exact heading       | Access | TechBuilder URL                                               | Sections | Entry / filter forms | Evidence |
| -------------------------- | ------ | ------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Home](#page-site-manager) | M      | [/site-manager](https://techbuilder.pooniya.com/site-manager) |       18 |                0 / 0 | B        |

#### Materials

| Page / exact heading                                     | Access | TechBuilder URL                                                                                   | Sections | Entry / filter forms | Evidence |
| -------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Materials](#page-site-manager-materials)                | M      | [/site-manager/materials](https://techbuilder.pooniya.com/site-manager/materials)                 |        4 |                0 / 0 | B        |
| [Material entry](#page-site-manager-materials-entry)     | M      | [/site-manager/materials/entry](https://techbuilder.pooniya.com/site-manager/materials/entry)     |        2 |                1 / 1 | B        |
| [Material history](#page-site-manager-materials-history) | M      | [/site-manager/materials/history](https://techbuilder.pooniya.com/site-manager/materials/history) |        2 |                0 / 1 | B        |
| [Material types](#page-site-manager-materials-types)     | M      | [/site-manager/materials/types](https://techbuilder.pooniya.com/site-manager/materials/types)     |        1 |                2 / 0 | B        |

#### My Khata

| Page / exact heading                                                 | Access | TechBuilder URL                                                                                                                                                                     | Sections | Entry / filter forms | Evidence |
| -------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Expense entry](#page-site-manager-expense)                          | M      | [/site-manager/expense](https://techbuilder.pooniya.com/site-manager/expense)                                                                                                       |        2 |                1 / 0 | B        |
| [Khata](#page-site-manager-khata)                                    | M      | [/site-manager/khata](https://techbuilder.pooniya.com/site-manager/khata)                                                                                                           |        9 |                0 / 0 | B        |
| [Vendors](#page-site-manager-vendors)                                | M      | [/site-manager/vendors](https://techbuilder.pooniya.com/site-manager/vendors)                                                                                                       |        3 |                0 / 0 | B        |
| [Approvals](#page-site-manager-khata-approvals)                      | M      | [/site-manager/khata/approvals](https://techbuilder.pooniya.com/site-manager/khata/approvals)                                                                                       |        2 |                1 / 1 | B        |
| [Expense entry](#page-site-manager-khata-expense)                    | M      | [/site-manager/khata/expense](https://techbuilder.pooniya.com/site-manager/khata/expense)                                                                                           |        2 |                0 / 0 | B        |
| [Give money (work cash)](#page-site-manager-khata-give)              | M      | [/site-manager/khata/give](https://techbuilder.pooniya.com/site-manager/khata/give)                                                                                                 |        2 |                1 / 1 | B        |
| [Receive money (work cash)](#page-site-manager-khata-receive)        | M      | [/site-manager/khata/receive](https://techbuilder.pooniya.com/site-manager/khata/receive)                                                                                           |        2 |                1 / 1 | B        |
| [Who holds what](#page-site-manager-khata-rollup)                    | M      | [/site-manager/khata/rollup](https://techbuilder.pooniya.com/site-manager/khata/rollup)                                                                                             |        0 |                0 / 0 | B        |
| [Give salary](#page-site-manager-khata-salary)                       | M      | [/site-manager/khata/salary](https://techbuilder.pooniya.com/site-manager/khata/salary)                                                                                             |        2 |                1 / 1 | B        |
| [Vendors](#page-site-manager-khata-vendors)                          | M      | [/site-manager/khata/vendors](https://techbuilder.pooniya.com/site-manager/khata/vendors)                                                                                           |        3 |                0 / 0 | B        |
| [Expense](#page-site-manager-khata-expense-form)                     | M      | [/site-manager/khata/expense/form](https://techbuilder.pooniya.com/site-manager/khata/expense/form)                                                                                 |        1 |                1 / 0 | B        |
| [Ramdev kirana](#page-site-manager-khata-vendors-vendorid)           | M      | [/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87](https://techbuilder.pooniya.com/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87)                 |        1 |                0 / 0 | B        |
| [Add vendor](#page-site-manager-khata-vendors-add)                   | M      | [/site-manager/khata/vendors/add](https://techbuilder.pooniya.com/site-manager/khata/vendors/add)                                                                                   |        1 |                1 / 0 | B        |
| [Record a payment](#page-site-manager-khata-vendors-pay)             | M      | [/site-manager/khata/vendors/pay](https://techbuilder.pooniya.com/site-manager/khata/vendors/pay)                                                                                   |        1 |                1 / 0 | B        |
| [Payment history](#page-site-manager-khata-vendors-vendorid-history) | M      | [/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history](https://techbuilder.pooniya.com/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history) |        3 |                0 / 0 | B        |
| [Record a payment](#page-site-manager-khata-vendors-vendorid-pay)    | M      | [/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay](https://techbuilder.pooniya.com/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay)         |        1 |                1 / 0 | B        |

#### Notifications

| Page / exact heading                              | Access | TechBuilder URL                                                                           | Sections | Entry / filter forms | Evidence |
| ------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Notifications](#page-site-manager-notifications) | M      | [/site-manager/notifications](https://techbuilder.pooniya.com/site-manager/notifications) |        1 |                0 / 1 | B        |

#### People

| Page / exact heading                                          | Access | TechBuilder URL                                                                                                                                       | Sections | Entry / filter forms | Evidence |
| ------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [People](#page-site-manager-people)                           | M      | [/site-manager/people](https://techbuilder.pooniya.com/site-manager/people)                                                                           |        5 |                0 / 0 | B        |
| [Person details (person name)](#page-site-manager-people-id)  | M      | [/site-manager/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb](https://techbuilder.pooniya.com/site-manager/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb) |        7 |                2 / 1 | B        |
| [New crew](#page-site-manager-people-add-crew)                | M      | [/site-manager/people/add-crew](https://techbuilder.pooniya.com/site-manager/people/add-crew)                                                         |        1 |                3 / 1 | B        |
| [Add member](#page-site-manager-people-add-member)            | M      | [/site-manager/people/add-member](https://techbuilder.pooniya.com/site-manager/people/add-member)                                                     |        4 |                3 / 1 | B        |
| [Crews](#page-site-manager-people-crews)                      | M      | [/site-manager/people/crews](https://techbuilder.pooniya.com/site-manager/people/crews)                                                               |        5 |                4 / 1 | B        |
| [Site team ID cards](#page-site-manager-people-labour-master) | M      | [/site-manager/people/labour-master](https://techbuilder.pooniya.com/site-manager/people/labour-master)                                               |        3 |                2 / 1 | B        |
| [Logins](#page-site-manager-people-logins)                    | M      | [/site-manager/people/logins](https://techbuilder.pooniya.com/site-manager/people/logins)                                                             |        4 |                3 / 1 | B        |

#### Profile

| Page / exact heading                  | Access | TechBuilder URL                                                               | Sections | Entry / filter forms | Evidence |
| ------------------------------------- | ------ | ----------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Profile](#page-site-manager-profile) | M      | [/site-manager/profile](https://techbuilder.pooniya.com/site-manager/profile) |        2 |                1 / 0 | B        |

#### Progress

| Page / exact heading                                       | Access | TechBuilder URL                                                                                   | Sections | Entry / filter forms | Evidence |
| ---------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Progress](#page-site-manager-progress)                    | M      | [/site-manager/progress](https://techbuilder.pooniya.com/site-manager/progress)                   |        4 |                0 / 0 | B        |
| [Report damage](#page-site-manager-progress-damage)        | M      | [/site-manager/progress/damage](https://techbuilder.pooniya.com/site-manager/progress/damage)     |        3 |                2 / 0 | B        |
| [Material entry](#page-site-manager-progress-material)     | M      | [/site-manager/progress/material](https://techbuilder.pooniya.com/site-manager/progress/material) |        2 |                1 / 1 | B        |
| [Site progress report](#page-site-manager-progress-report) | M      | [/site-manager/progress/report](https://techbuilder.pooniya.com/site-manager/progress/report)     |        3 |                1 / 0 | B        |

#### Settings

| Page / exact heading                                                                | Access | TechBuilder URL                                                                                                           | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Settings](#page-site-manager-settings)                                             | M      | [/site-manager/settings](https://techbuilder.pooniya.com/site-manager/settings)                                           |        5 |                0 / 0 | B        |
| [Expense categories](#page-site-manager-settings-categories)                        | M      | [/site-manager/settings/categories](https://techbuilder.pooniya.com/site-manager/settings/categories)                     |        1 |                1 / 0 | B        |
| [Emergency contacts](#page-site-manager-settings-contacts)                          | M      | [/site-manager/settings/contacts](https://techbuilder.pooniya.com/site-manager/settings/contacts)                         |        1 |                1 / 0 | B        |
| [Request-form fields](#page-site-manager-settings-fields)                           | M      | [/site-manager/settings/fields](https://techbuilder.pooniya.com/site-manager/settings/fields)                             |        1 |                1 / 0 | B        |
| [Form configuration](#page-site-manager-settings-forms)                             | M      | [/site-manager/settings/forms](https://techbuilder.pooniya.com/site-manager/settings/forms)                               |        1 |                0 / 0 | B        |
| [Limits](#page-site-manager-settings-limits)                                        | M      | [/site-manager/settings/limits](https://techbuilder.pooniya.com/site-manager/settings/limits)                             |        1 |                1 / 0 | B        |
| [Complaint](#page-site-manager-settings-forms-complaint)                            | M      | [/site-manager/settings/forms/complaint](https://techbuilder.pooniya.com/site-manager/settings/forms/complaint)           |        1 |                1 / 0 | B        |
| [Vehicle damage](#page-site-manager-settings-forms-damage)                          | M      | [/site-manager/settings/forms/damage](https://techbuilder.pooniya.com/site-manager/settings/forms/damage)                 |        1 |                1 / 0 | B        |
| [Expense (direct entry)](#page-site-manager-settings-forms-expense)                 | M      | [/site-manager/settings/forms/expense](https://techbuilder.pooniya.com/site-manager/settings/forms/expense)               |        1 |                1 / 0 | B        |
| [Expense request (worker/driver)](#page-site-manager-settings-forms-expenserequest) | M      | [/site-manager/settings/forms/expenseRequest](https://techbuilder.pooniya.com/site-manager/settings/forms/expenseRequest) |        1 |                1 / 0 | B        |
| [Fuel](#page-site-manager-settings-forms-fuel)                                      | M      | [/site-manager/settings/forms/fuel](https://techbuilder.pooniya.com/site-manager/settings/forms/fuel)                     |        1 |                1 / 0 | B        |
| [Material entry](#page-site-manager-settings-forms-materialentry)                   | M      | [/site-manager/settings/forms/materialEntry](https://techbuilder.pooniya.com/site-manager/settings/forms/materialEntry)   |        1 |                1 / 0 | B        |
| [Progress](#page-site-manager-settings-forms-progress)                              | M      | [/site-manager/settings/forms/progress](https://techbuilder.pooniya.com/site-manager/settings/forms/progress)             |        1 |                1 / 0 | B        |
| [Vehicle switch](#page-site-manager-settings-forms-vehicleswitch)                   | M      | [/site-manager/settings/forms/vehicleSwitch](https://techbuilder.pooniya.com/site-manager/settings/forms/vehicleSwitch)   |        1 |                1 / 0 | B        |

### Accountant

#### Complaints

| Page / exact heading                      | Access | TechBuilder URL                                                                 | Sections | Entry / filter forms | Evidence |
| ----------------------------------------- | ------ | ------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Complaints](#page-accountant-complaints) | A      | [/accountant/complaints](https://techbuilder.pooniya.com/accountant/complaints) |        2 |                1 / 0 | B        |

#### Fuel

| Page / exact heading                                          | Access | TechBuilder URL                                                                             | Sections | Entry / filter forms | Evidence |
| ------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Fuel](#page-accountant-fuel)                                 | A      | [/accountant/fuel](https://techbuilder.pooniya.com/accountant/fuel)                         |       10 |                0 / 1 | B        |
| [Vehicle analysis](#page-accountant-fuel-analysis)            | A      | [/accountant/fuel/analysis](https://techbuilder.pooniya.com/accountant/fuel/analysis)       |        1 |                0 / 1 | B        |
| [Driver fills](#page-accountant-fuel-fills)                   | A      | [/accountant/fuel/fills](https://techbuilder.pooniya.com/accountant/fuel/fills)             |        2 |                1 / 0 | B        |
| [Match flags](#page-accountant-fuel-flags)                    | A      | [/accountant/fuel/flags](https://techbuilder.pooniya.com/accountant/fuel/flags)             |        1 |                0 / 1 | B        |
| [Issuances](#page-accountant-fuel-issuances)                  | A      | [/accountant/fuel/issuances](https://techbuilder.pooniya.com/accountant/fuel/issuances)     |        1 |                0 / 1 | B        |
| [Purchases](#page-accountant-fuel-purchases)                  | A      | [/accountant/fuel/purchases](https://techbuilder.pooniya.com/accountant/fuel/purchases)     |        1 |                0 / 1 | B        |
| [Vehicle today — day-wise](#page-accountant-fuel-vehicle-day) | A      | [/accountant/fuel/vehicle-day](https://techbuilder.pooniya.com/accountant/fuel/vehicle-day) |        1 |                0 / 1 | B        |

#### Home

| Page / exact heading     | Access | TechBuilder URL                                           | Sections | Entry / filter forms | Evidence |
| ------------------------ | ------ | --------------------------------------------------------- | -------: | -------------------: | -------- |
| [Home](#page-accountant) | A      | [/accountant](https://techbuilder.pooniya.com/accountant) |       18 |                0 / 0 | B        |

#### My Khata

| Page / exact heading                                                                | Access | TechBuilder URL                                                                                                                                                                 | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Khata](#page-accountant-khata)                                                     | A      | [/accountant/khata](https://techbuilder.pooniya.com/accountant/khata)                                                                                                           |        9 |                0 / 0 | B        |
| [Vendors](#page-accountant-vendors)                                                 | A      | [/accountant/vendors](https://techbuilder.pooniya.com/accountant/vendors)                                                                                                       |        1 |                0 / 0 | B        |
| [Verify](#page-accountant-verify)                                                   | A      | [/accountant/verify](https://techbuilder.pooniya.com/accountant/verify)                                                                                                         |        1 |                1 / 1 | B        |
| [Approvals](#page-accountant-khata-approvals)                                       | A      | [/accountant/khata/approvals](https://techbuilder.pooniya.com/accountant/khata/approvals)                                                                                       |        3 |                2 / 1 | B        |
| [Give money (work cash)](#page-accountant-khata-give)                               | A      | [/accountant/khata/give](https://techbuilder.pooniya.com/accountant/khata/give)                                                                                                 |        2 |                1 / 1 | B        |
| [Receive money (work cash)](#page-accountant-khata-receive)                         | A      | [/accountant/khata/receive](https://techbuilder.pooniya.com/accountant/khata/receive)                                                                                           |        2 |                1 / 1 | B        |
| [Who holds what](#page-accountant-khata-rollup)                                     | A      | [/accountant/khata/rollup](https://techbuilder.pooniya.com/accountant/khata/rollup)                                                                                             |        0 |                0 / 0 | B        |
| [Give salary](#page-accountant-khata-salary)                                        | A      | [/accountant/khata/salary](https://techbuilder.pooniya.com/accountant/khata/salary)                                                                                             |        2 |                1 / 1 | B        |
| [Vendors](#page-accountant-khata-vendors)                                           | A      | [/accountant/khata/vendors](https://techbuilder.pooniya.com/accountant/khata/vendors)                                                                                           |        3 |                0 / 0 | B        |
| [Verify](#page-accountant-khata-verify)                                             | A      | [/accountant/khata/verify](https://techbuilder.pooniya.com/accountant/khata/verify)                                                                                             |        5 |                1 / 1 | B        |
| [Ramdev kirana](#page-accountant-khata-vendors-vendorid)                            | A      | [/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87](https://techbuilder.pooniya.com/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87)                 |        1 |                0 / 0 | B        |
| [Add vendor](#page-accountant-khata-vendors-add)                                    | A      | [/accountant/khata/vendors/add](https://techbuilder.pooniya.com/accountant/khata/vendors/add)                                                                                   |        1 |                1 / 0 | B        |
| [Record a payment](#page-accountant-khata-vendors-pay)                              | A      | [/accountant/khata/vendors/pay](https://techbuilder.pooniya.com/accountant/khata/vendors/pay)                                                                                   |        1 |                1 / 0 | B        |
| [Expenses awaiting your tick](#page-accountant-khata-verify-expenses)               | A      | [/accountant/khata/verify/expenses](https://techbuilder.pooniya.com/accountant/khata/verify/expenses)                                                                           |        2 |                1 / 1 | B        |
| [Salary verification](#page-accountant-khata-verify-salary)                         | A      | [/accountant/khata/verify/salary](https://techbuilder.pooniya.com/accountant/khata/verify/salary)                                                                               |        1 |                0 / 1 | B        |
| [Cash transfers awaiting your tick](#page-accountant-khata-verify-transfers)        | A      | [/accountant/khata/verify/transfers](https://techbuilder.pooniya.com/accountant/khata/verify/transfers)                                                                         |        2 |                1 / 1 | B        |
| [Vendor payments awaiting your tick](#page-accountant-khata-verify-vendor-payments) | A      | [/accountant/khata/verify/vendor-payments](https://techbuilder.pooniya.com/accountant/khata/verify/vendor-payments)                                                             |        1 |                0 / 1 | B        |
| [Payment history](#page-accountant-khata-vendors-vendorid-history)                  | A      | [/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history](https://techbuilder.pooniya.com/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history) |        3 |                0 / 0 | B        |
| [Record a payment](#page-accountant-khata-vendors-vendorid-pay)                     | A      | [/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay](https://techbuilder.pooniya.com/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay)         |        1 |                1 / 0 | B        |

#### Notifications

| Page / exact heading                            | Access | TechBuilder URL                                                                       | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------- | ------ | ------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Notifications](#page-accountant-notifications) | A      | [/accountant/notifications](https://techbuilder.pooniya.com/accountant/notifications) |        0 |                0 / 1 | B        |

#### Profile

| Page / exact heading                | Access | TechBuilder URL                                                           | Sections | Entry / filter forms | Evidence |
| ----------------------------------- | ------ | ------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Profile](#page-accountant-profile) | A      | [/accountant/profile](https://techbuilder.pooniya.com/accountant/profile) |        2 |                1 / 0 | B        |

#### Progress

| Page / exact heading                 | Access | TechBuilder URL                                                             | Sections | Entry / filter forms | Evidence |
| ------------------------------------ | ------ | --------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [My work](#page-accountant-progress) | A      | [/accountant/progress](https://techbuilder.pooniya.com/accountant/progress) |        1 |                0 / 1 | B        |

### Supervisor

#### Approvals

| Page / exact heading                    | Access | TechBuilder URL                                                               | Sections | Entry / filter forms | Evidence |
| --------------------------------------- | ------ | ----------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Approvals](#page-supervisor-approvals) | S      | [/supervisor/approvals](https://techbuilder.pooniya.com/supervisor/approvals) |        2 |                1 / 1 | B        |

#### Complaints

| Page / exact heading                      | Access | TechBuilder URL                                                                 | Sections | Entry / filter forms | Evidence |
| ----------------------------------------- | ------ | ------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Complaints](#page-supervisor-complaints) | S      | [/supervisor/complaints](https://techbuilder.pooniya.com/supervisor/complaints) |        2 |                1 / 0 | B        |

#### Fleet

| Page / exact heading            | Access | TechBuilder URL                                                       | Sections | Entry / filter forms | Evidence |
| ------------------------------- | ------ | --------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Fleet](#page-supervisor-fleet) | S      | [/supervisor/fleet](https://techbuilder.pooniya.com/supervisor/fleet) |        1 |                1 / 0 | B        |

#### Fuel

| Page / exact heading                            | Access | TechBuilder URL                                                                     | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------- | ------ | ----------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Fuel](#page-supervisor-fuel)                   | S      | [/supervisor/fuel](https://techbuilder.pooniya.com/supervisor/fuel)                 |        5 |                0 / 0 | B        |
| [Buy stock](#page-supervisor-fuel-buy)          | S      | [/supervisor/fuel/buy](https://techbuilder.pooniya.com/supervisor/fuel/buy)         |        1 |                1 / 0 | B        |
| [Driver fills](#page-supervisor-fuel-fills)     | S      | [/supervisor/fuel/fills](https://techbuilder.pooniya.com/supervisor/fuel/fills)     |        2 |                1 / 0 | B        |
| [Issue to vehicle](#page-supervisor-fuel-issue) | S      | [/supervisor/fuel/issue](https://techbuilder.pooniya.com/supervisor/fuel/issue)     |        1 |                1 / 0 | B        |
| [Fuel records](#page-supervisor-fuel-records)   | S      | [/supervisor/fuel/records](https://techbuilder.pooniya.com/supervisor/fuel/records) |        3 |                0 / 1 | B        |

#### Gallery

| Page / exact heading                      | Access | TechBuilder URL                                                           | Sections | Entry / filter forms | Evidence |
| ----------------------------------------- | ------ | ------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Photo gallery](#page-supervisor-gallery) | S      | [/supervisor/gallery](https://techbuilder.pooniya.com/supervisor/gallery) |        1 |                0 / 1 | B        |

#### Home

| Page / exact heading     | Access | TechBuilder URL                                           | Sections | Entry / filter forms | Evidence |
| ------------------------ | ------ | --------------------------------------------------------- | -------: | -------------------: | -------- |
| [Home](#page-supervisor) | S      | [/supervisor](https://techbuilder.pooniya.com/supervisor) |       16 |                0 / 0 | B        |

#### My Khata

| Page / exact heading                                | Access | TechBuilder URL                                                                         | Sections | Entry / filter forms | Evidence |
| --------------------------------------------------- | ------ | --------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Khata](#page-supervisor-khata)                     | S      | [/supervisor/khata](https://techbuilder.pooniya.com/supervisor/khata)                   |        3 |                0 / 0 | B        |
| [New expense request](#page-supervisor-khata-form)  | S      | [/supervisor/khata/form](https://techbuilder.pooniya.com/supervisor/khata/form)         |        1 |                1 / 0 | B        |
| [Money I've taken](#page-supervisor-khata-my-money) | S      | [/supervisor/khata/my-money](https://techbuilder.pooniya.com/supervisor/khata/my-money) |        0 |                0 / 0 | B        |

#### Notifications

| Page / exact heading                            | Access | TechBuilder URL                                                                       | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------- | ------ | ------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Notifications](#page-supervisor-notifications) | S      | [/supervisor/notifications](https://techbuilder.pooniya.com/supervisor/notifications) |        1 |                0 / 1 | B        |

#### People

| Page / exact heading                                        | Access | TechBuilder URL                                                                                     | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [People](#page-supervisor-people)                           | S      | [/supervisor/people](https://techbuilder.pooniya.com/supervisor/people)                             |        3 |                0 / 0 | B        |
| [Add member](#page-supervisor-people-add-member)            | S      | [/supervisor/people/add-member](https://techbuilder.pooniya.com/supervisor/people/add-member)       |        2 |                2 / 0 | B        |
| [Site team ID cards](#page-supervisor-people-labour-master) | S      | [/supervisor/people/labour-master](https://techbuilder.pooniya.com/supervisor/people/labour-master) |        1 |                1 / 0 | B        |
| [Logins](#page-supervisor-people-logins)                    | S      | [/supervisor/people/logins](https://techbuilder.pooniya.com/supervisor/people/logins)               |        1 |                2 / 0 | B        |

#### Profile

| Page / exact heading                | Access | TechBuilder URL                                                           | Sections | Entry / filter forms | Evidence |
| ----------------------------------- | ------ | ------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Profile](#page-supervisor-profile) | S      | [/supervisor/profile](https://techbuilder.pooniya.com/supervisor/profile) |        2 |                1 / 0 | B        |

#### Progress

| Page / exact heading                                     | Access | TechBuilder URL                                                                               | Sections | Entry / filter forms | Evidence |
| -------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Progress](#page-supervisor-progress)                    | S      | [/supervisor/progress](https://techbuilder.pooniya.com/supervisor/progress)                   |        4 |                0 / 0 | B        |
| [Report damage](#page-supervisor-progress-damage)        | S      | [/supervisor/progress/damage](https://techbuilder.pooniya.com/supervisor/progress/damage)     |        3 |                2 / 0 | B        |
| [Material entry](#page-supervisor-progress-material)     | S      | [/supervisor/progress/material](https://techbuilder.pooniya.com/supervisor/progress/material) |        2 |                1 / 1 | B        |
| [Site progress report](#page-supervisor-progress-report) | S      | [/supervisor/progress/report](https://techbuilder.pooniya.com/supervisor/progress/report)     |        3 |                1 / 0 | B        |

### Driver

#### Complaints

| Page / exact heading                  | Access | TechBuilder URL                                                         | Sections | Entry / filter forms | Evidence |
| ------------------------------------- | ------ | ----------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Complaints](#page-driver-complaints) | D      | [/driver/complaints](https://techbuilder.pooniya.com/driver/complaints) |        2 |                1 / 0 | B        |

#### Fleet

| Page / exact heading            | Access | TechBuilder URL                                                   | Sections | Entry / filter forms | Evidence |
| ------------------------------- | ------ | ----------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Damage](#page-driver-damage)   | D      | [/driver/damage](https://techbuilder.pooniya.com/driver/damage)   |        2 |                2 / 0 | B        |
| [Vehicle](#page-driver-vehicle) | D      | [/driver/vehicle](https://techbuilder.pooniya.com/driver/vehicle) |        3 |                1 / 0 | B        |

#### Fuel

| Page / exact heading                  | Access | TechBuilder URL                                                                     | Sections | Entry / filter forms | Evidence |
| ------------------------------------- | ------ | ----------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Fuel](#page-driver-fuel)             | D      | [/driver/fuel](https://techbuilder.pooniya.com/driver/fuel)                         |        3 |                1 / 0 | B        |
| [Fuel](#page-driver-fuel-self-report) | D      | [/driver/fuel/self-report](https://techbuilder.pooniya.com/driver/fuel/self-report) |        1 |                1 / 0 | B        |

#### Home

| Page / exact heading | Access | TechBuilder URL                                   | Sections | Entry / filter forms | Evidence |
| -------------------- | ------ | ------------------------------------------------- | -------: | -------------------: | -------- |
| [Home](#page-driver) | D      | [/driver](https://techbuilder.pooniya.com/driver) |       13 |                0 / 0 | B        |

#### My Khata

| Page / exact heading                            | Access | TechBuilder URL                                                                 | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------- | ------ | ------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Khata](#page-driver-khata)                     | D      | [/driver/khata](https://techbuilder.pooniya.com/driver/khata)                   |        3 |                0 / 0 | B        |
| [New expense request](#page-driver-khata-form)  | D      | [/driver/khata/form](https://techbuilder.pooniya.com/driver/khata/form)         |        1 |                1 / 0 | B        |
| [Money I've taken](#page-driver-khata-my-money) | D      | [/driver/khata/my-money](https://techbuilder.pooniya.com/driver/khata/my-money) |        0 |                0 / 0 | B        |

#### Notifications

| Page / exact heading                        | Access | TechBuilder URL                                                               | Sections | Entry / filter forms | Evidence |
| ------------------------------------------- | ------ | ----------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Notifications](#page-driver-notifications) | D      | [/driver/notifications](https://techbuilder.pooniya.com/driver/notifications) |        1 |                0 / 1 | B        |

#### Profile

| Page / exact heading            | Access | TechBuilder URL                                                   | Sections | Entry / filter forms | Evidence |
| ------------------------------- | ------ | ----------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Profile](#page-driver-profile) | D      | [/driver/profile](https://techbuilder.pooniya.com/driver/profile) |        3 |                1 / 0 | B        |

#### Progress

| Page / exact heading              | Access | TechBuilder URL                                                     | Sections | Entry / filter forms | Evidence |
| --------------------------------- | ------ | ------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Progress](#page-driver-progress) | D      | [/driver/progress](https://techbuilder.pooniya.com/driver/progress) |        3 |                2 / 0 | B        |

### Worker

#### Complaints

| Page / exact heading                  | Access | TechBuilder URL                                                         | Sections | Entry / filter forms | Evidence |
| ------------------------------------- | ------ | ----------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Complaints](#page-worker-complaints) | W      | [/worker/complaints](https://techbuilder.pooniya.com/worker/complaints) |        2 |                1 / 0 | B        |

#### Home

| Page / exact heading | Access | TechBuilder URL                                   | Sections | Entry / filter forms | Evidence |
| -------------------- | ------ | ------------------------------------------------- | -------: | -------------------: | -------- |
| [Home](#page-worker) | W      | [/worker](https://techbuilder.pooniya.com/worker) |        8 |                0 / 0 | B        |

#### My Khata

| Page / exact heading                            | Access | TechBuilder URL                                                                 | Sections | Entry / filter forms | Evidence |
| ----------------------------------------------- | ------ | ------------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Khata](#page-worker-khata)                     | W      | [/worker/khata](https://techbuilder.pooniya.com/worker/khata)                   |        3 |                0 / 0 | B        |
| [New expense request](#page-worker-khata-form)  | W      | [/worker/khata/form](https://techbuilder.pooniya.com/worker/khata/form)         |        1 |                1 / 0 | B        |
| [Money I've taken](#page-worker-khata-my-money) | W      | [/worker/khata/my-money](https://techbuilder.pooniya.com/worker/khata/my-money) |        0 |                0 / 0 | B        |

#### Notifications

| Page / exact heading                        | Access | TechBuilder URL                                                               | Sections | Entry / filter forms | Evidence |
| ------------------------------------------- | ------ | ----------------------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Notifications](#page-worker-notifications) | W      | [/worker/notifications](https://techbuilder.pooniya.com/worker/notifications) |        1 |                0 / 1 | B        |

#### Profile

| Page / exact heading            | Access | TechBuilder URL                                                   | Sections | Entry / filter forms | Evidence |
| ------------------------------- | ------ | ----------------------------------------------------------------- | -------: | -------------------: | -------- |
| [Profile](#page-worker-profile) | W      | [/worker/profile](https://techbuilder.pooniya.com/worker/profile) |        3 |                1 / 0 | B        |

## Unique form totals

| Module                 | Entry / preference | Search / filter |  Total | Stable IDs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------- | -----------------: | --------------: | -----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account & onboarding   |                  2 |               0 |      2 | [AUTH-PASSWORD](#form-auth-password), [AUTH-SIGN-IN](#form-auth-sign-in)                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Company administration |                  3 |               1 |      4 | [ADMIN-COMPANY](#form-admin-company), [ADMIN-LOGIN](#form-admin-login), [ADMIN-OWNER](#form-admin-owner), [ADMIN-SEARCH](#form-admin-search)                                                                                                                                                                                                                                                                                                                                                                         |
| Complaints             |                  1 |               1 |      2 | [SUPPORT-RAISE](#form-support-raise), [SUPPORT-SEARCH](#form-support-search)                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Fleet                  |                 11 |               2 |     13 | [FLEET-ALLOT](#form-fleet-allot), [FLEET-CLOSE](#form-fleet-close), [FLEET-DAMAGE](#form-fleet-damage), [FLEET-DECIDE](#form-fleet-decide), [FLEET-DOC](#form-fleet-doc), [FLEET-EDIT](#form-fleet-edit), [FLEET-REMINDER](#form-fleet-reminder), [FLEET-REMINDER-FILTER](#form-fleet-reminder-filter), [FLEET-RESOLVE](#form-fleet-resolve), [FLEET-SWITCH](#form-fleet-switch), [FLEET-TYPE](#form-fleet-type), [FLEET-VCR-FILTER](#form-fleet-vcr-filter), [FLEET-VEHICLE](#form-fleet-vehicle)                   |
| Fuel                   |                  6 |               7 |     13 | [FUEL-ACK](#form-fuel-ack), [FUEL-ANALYSIS-FILTER](#form-fuel-analysis-filter), [FUEL-BUY](#form-fuel-buy), [FUEL-ENTRY](#form-fuel-entry), [FUEL-FLAG-FILTER](#form-fuel-flag-filter), [FUEL-ISSUE](#form-fuel-issue), [FUEL-ISSUE-FILTER](#form-fuel-issue-filter), [FUEL-PURCHASE-FILTER](#form-fuel-purchase-filter), [FUEL-RECORD-FILTER](#form-fuel-record-filter), [FUEL-REVIEW](#form-fuel-review), [FUEL-SCOPE](#form-fuel-scope), [FUEL-SELF](#form-fuel-self), [FUEL-VEHICLE-DAY](#form-fuel-vehicle-day) |
| Gallery                |                  0 |               1 |      1 | [GALLERY-FILTER](#form-gallery-filter)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Materials              |                  3 |               1 |      4 | [MAT-EDIT](#form-mat-edit), [MAT-HISTORY](#form-mat-history), [MAT-LOG](#form-mat-log), [MAT-TYPE](#form-mat-type)                                                                                                                                                                                                                                                                                                                                                                                                   |
| My Khata               |                  9 |               4 |     13 | [APPROVAL-FILTER](#form-approval-filter), [KH-APPROVE](#form-kh-approve), [KH-EXPENSE](#form-kh-expense), [KH-FLAG](#form-kh-flag), [KH-GIVE](#form-kh-give), [KH-HISTORY-FILTER](#form-kh-history-filter), [KH-RECEIVE](#form-kh-receive), [KH-REQUEST](#form-kh-request), [KH-SALARY](#form-kh-salary), [KH-SITE](#form-kh-site), [KH-VENDOR](#form-kh-vendor), [KH-VENDOR-PAY](#form-kh-vendor-pay), [KH-VERIFY-FILTER](#form-kh-verify-filter)                                                                   |
| Notifications          |                  0 |               1 |      1 | [NOTIF-FILTER](#form-notif-filter)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| People                 |                  7 |               2 |      9 | [PEOPLE-ADD](#form-people-add), [PEOPLE-CREW](#form-people-crew), [PEOPLE-CREW-DETAIL](#form-people-crew-detail), [PEOPLE-CREW-MEMBERS](#form-people-crew-members), [PEOPLE-DETAIL-FILTER](#form-people-detail-filter), [PEOPLE-ID-EDIT](#form-people-id-edit), [PEOPLE-LOGIN-EDIT](#form-people-login-edit), [PEOPLE-LOGIN-FILTER](#form-people-login-filter), [PEOPLE-PAY](#form-people-pay)                                                                                                                       |
| Profile                |                  1 |               0 |      1 | [PROFILE-GUARDIAN](#form-profile-guardian)                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Progress               |                  3 |               2 |      5 | [PROG-ACTIVITY](#form-prog-activity), [PROG-END](#form-prog-end), [PROG-REPORT](#form-prog-report), [PROG-SITE](#form-prog-site), [PROG-START](#form-prog-start)                                                                                                                                                                                                                                                                                                                                                     |
| Public website         |                  1 |               0 |      1 | [PUBLIC-ENQUIRY](#form-public-enquiry)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Settings               |                  8 |               0 |      8 | [SET-BRAND](#form-set-brand), [SET-CATEGORIES](#form-set-categories), [SET-CONTACT](#form-set-contact), [SET-CUTOFF](#form-set-cutoff), [SET-FIELDS](#form-set-fields), [SET-FORM-CONFIG](#form-set-form-config), [SET-LIMITS](#form-set-limits), [SET-ORG-EXPENSE](#form-set-org-expense)                                                                                                                                                                                                                           |
| Sites                  |                  2 |               1 |      3 | [SITE-CREATE](#form-site-create), [SITE-EDIT](#form-site-edit), [SITE-RECORD-FILTER](#form-site-record-filter)                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Total**              |             **57** |          **23** | **80** |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

Each form ID represents a user action with editable input. Create/edit flows that write different records have separate IDs. Conditional payment choices, meter types, local configuration and wizard steps share the parent ID. A multi-photo component is one control regardless of file limit. The form subtotal includes input-driven preferences, and the filter subtotal includes scope/date selectors. Confirmation, copy, reveal, pagination, mark-read, reset-password generation and direct status actions have no editable field to count.

## Navigation and page details

Tenant role layouts pin sessions to their own role route. A deep link can redirect to login, change password or the current role home. On desktop, primary and secondary destinations use the sidebar. On mobile, the primary navigation and the menu expose the same role-gated destinations. Notifications also open from the header bell. Home shortcut tiles follow the role's available navigation and can go directly to a form. Account menu entries include Profile, Change password, Contact and Sign out. Contact opens the in-app panel with site contacts, platform contacts and the Complaints destination where available. Notifications can mark a row read and navigate to its associated action. Worker and Driver Khata access depends on the per-person Khata flag. This reference uses English UI labels.

[Navigation registry](../web/src/lib/nav.ts) · [Role route mapping](../web/src/lib/roles.ts) · [Permission matrix](../shared/src/permissions.ts) · [App shell](../web/src/components/layout/app-shell.tsx) · [Contact panel](../web/src/components/layout/contact-panel.tsx) · [Session guard](../web/src/lib/server/require-session.ts) · [English labels](../web/src/lib/i18n/messages.en.ts)

Insights, Reports, the public Reports help article, the blog, Calculators, and the web language selector and language help page are outside the Android inventory. Source-only developer tools under `/dev` and API endpoints are outside the user-facing page total.

## Account & onboarding pages

<a id="page-change-password"></a>

### Change password · `/change-password`

**Owner, Site Manager, Accountant, Supervisor, Driver, Worker → Account & onboarding → Change password.** [/change-password](https://techbuilder.pooniya.com/change-password) · L · 1 sections · 1 forms. [Route source](../web/src/app/change-password/page.tsx)

The password form rendered in a signed-in local browser session.

Sections or tabs in order of the observed page and its routed entries

- Change password

- **Input actions on this URL** → Change password [AUTH-PASSWORD](#form-auth-password). An inline form retains this URL unless the action above names another destination.

<a id="page-delete-account"></a>

### Delete Your Account · `/delete-account`

**Public → Account & onboarding → Delete Your Account.** [/delete-account](https://techbuilder.pooniya.com/delete-account) · B · 4 sections · 0 forms. [Route source](../web/src/app/delete-account/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- How to request account deletion
- What is deleted
- Data that may be retained
- Need help?

- **Account deletion instructions** → Follow the stated support contact path. No self-service delete submission form here.
- **0 input forms on this page.**

<a id="page-login"></a>

### Login · `/login`

**Public → Account & onboarding → Login.** [/login](https://techbuilder.pooniya.com/login) · B · 3 sections · 1 forms. [Route source](../web/src/app/login/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Login
- Demo
- Get started

- **Login** → Sign-in form. Forced password change and first-run onboarding are possible destinations. [/change-password](#page-change-password). Form [AUTH-PASSWORD](#form-auth-password).
- **Demo → Demo logins** → Expands one quick-fill action per tenant role when deployment enables demo.
- **Get started** → Company enquiry. [/get-started](#page-get-started). Form [PUBLIC-ENQUIRY](#form-public-enquiry).
- **Visible controls and links** → Show password, Log in, Try a demo login, Get started → [/get-started](#page-get-started).
- **Input actions on this URL** → Login [AUTH-SIGN-IN](#form-auth-sign-in). An inline form retains this URL unless the action above names another destination.

<a id="page-onboarding"></a>

### Get started · `/onboarding`

**Owner, Site Manager, Accountant, Supervisor, Driver, Worker → Account & onboarding → Get started.** [/onboarding?next=%2Fowner](https://techbuilder.pooniya.com/onboarding?next=%2Fowner) · B · 1 section · 0 forms. [Route source](../web/src/app/onboarding/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Intro slides

- **Skip / Get started** → Continue directly to the permitted next route in English. The web deep link carries that route in `next`, for example `?next=%2Fowner`.
- **0 input forms on this page.**

## Docs pages

<a id="page-docs"></a>

### Help & guides · `/docs`

**Public → Docs → Help & guides.** [/docs](https://techbuilder.pooniya.com/docs) · B · 8 sections · 0 forms. [Route source](../web/src/app/docs/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Docs
- Getting started
- The six roles
- How it works
- Help
- Install it on your phone
- Frequently asked questions
- Glossary

- **Routed destinations** → [Getting started](#page-docs-getting-started), [Install it on your phone](#page-docs-install), [The six roles](#page-docs-roles), [Frequently asked questions](#page-docs-faq), [Glossary](#page-docs-glossary).
- **Visible controls and links** → Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary).
- **0 input forms on this page.**

<a id="page-docs-faq"></a>

### Frequently asked questions · `/docs/faq`

**Public → Docs → Frequently asked questions.** [/docs/faq](https://techbuilder.pooniya.com/docs/faq) · B · 8 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Getting started
- Logging in
- Roles and access
- Daily use
- Money
- Phones and installing
- Data and privacy
- Support and cost

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Glossary → [/docs/glossary](#page-docs-glossary), How do I get Construction Saathi for my company?, How long does setup take?, Do I have to configure anything myself?, What do you need from me to start?, Can I try it before deciding?, What is my login name?, I forgot my password., Can two people share one login?, Can I use the same login on two phones?, Why was I asked to change my password on the first login?, What are the six roles?, Which role should I give to whom?, Can a worker see money?, Can a site manager see another site?, Can I change someone’s role later?, What happens when someone leaves?, What does the team have to do every day?, What if someone forgets to fill the day’s record?, Can I add yesterday’s entry?, Can an entry be edited or deleted after saving?, Who approves an expense?, What is the two-tick rule?, How is cash-in-hand calculated?, What is khata?, What is udhaar and how do I track a shop’s account?, Is salary used in any calculation?, Can the accountant see analytics?, Which phones does it work on?, Do I need to install anything from the Play Store?, How do I install it on iPhone?, How much data does it use?, Does it work without internet?, Where is our data stored?, Can another company see our data?, Who can see a complaint?, Do you sell or share our data?, Can we export everything?, What happens to our data if we stop?, How much does it cost?, Who do I call when something breaks?, Do you train our team?, Is it available in other languages?, Can you add a feature we need?, Next → [/docs/glossary](#page-docs-glossary).
- **0 input forms on this page.**

<a id="page-docs-getting-started"></a>

### Getting started · `/docs/getting-started`

**Public → Docs → Getting started.** [/docs/getting-started](https://techbuilder.pooniya.com/docs/getting-started) · B · 6 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- What this is
- How your company was set up
- Your login name
- Signing in the first time
- The owner’s first three tasks
- What a normal day looks like

- **Visible controls and links** → Docs → [/docs](#page-docs), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Sample video, View larger, Understand the six roles → [/docs/roles](#page-docs-roles), Next → [/docs/install](#page-docs-install).
- **0 input forms on this page.**

<a id="page-docs-glossary"></a>

### Glossary · `/docs/glossary`

**Public → Docs → Glossary.** [/docs/glossary](https://techbuilder.pooniya.com/docs/glossary) · B · 0 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Previous → [/docs/faq](#page-docs-faq).
- **0 input forms on this page.**

<a id="page-docs-install"></a>

### Install it on your phone · `/docs/install`

**Public → Docs → Install it on your phone.** [/docs/install](https://techbuilder.pooniya.com/docs/install) · B · 5 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Android (Chrome)
- iPhone (Safari)
- Computer (Chrome or Edge)
- Updating
- How much data does it use?

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), View larger, Previous → [/docs/getting-started](#page-docs-getting-started).
- **0 input forms on this page.**

<a id="page-docs-roles"></a>

### The six roles · `/docs/roles`

**Public → Docs → The six roles.** [/docs/roles](https://techbuilder.pooniya.com/docs/roles) · B · 7 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Who can spend and who can approve
- Owner
- Site Manager
- Supervisor (Mistri)
- Accountant
- Driver
- Worker

- **Routed destinations** → [Owner](#page-docs-roles-owner), [Site Manager](#page-docs-roles-site-manager), [Supervisor (Mistri)](#page-docs-roles-supervisor), [Accountant](#page-docs-roles-accountant), [Driver](#page-docs-roles-driver), [Worker](#page-docs-roles-worker).
- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Supervisor → [/docs/roles/supervisor](#page-docs-roles-supervisor), Next → [/docs/roles/owner](#page-docs-roles-owner).
- **0 input forms on this page.**

<a id="page-docs-features-approvals"></a>

### Approvals and requests · `/docs/features/approvals`

**Public → Docs → Approvals and requests.** [/docs/features/approvals](https://techbuilder.pooniya.com/docs/features/approvals) · B · 2 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Who decides
- What approval actually does

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/features/verification](#page-docs-features-verification), Next → [/docs/features/fuel](#page-docs-features-fuel).
- **0 input forms on this page.**

<a id="page-docs-features-complaints"></a>

### Complaints · `/docs/features/complaints`

**Public → Docs → Complaints.** [/docs/features/complaints](https://techbuilder.pooniya.com/docs/features/complaints) · B · 1 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Who sees it

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/features/vendors](#page-docs-features-vendors).
- **0 input forms on this page.**

<a id="page-docs-features-fleet"></a>

### Fleet and vehicles · `/docs/features/fleet`

**Public → Docs → Fleet and vehicles.** [/docs/features/fleet](https://techbuilder.pooniya.com/docs/features/fleet) · B · 2 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Assigning a driver
- Documents and reminders

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/features/materials](#page-docs-features-materials), Next → [/docs/features/people](#page-docs-features-people).
- **0 input forms on this page.**

<a id="page-docs-features-fuel"></a>

### Fuel · `/docs/features/fuel`

**Public → Docs → Fuel.** [/docs/features/fuel](https://techbuilder.pooniya.com/docs/features/fuel) · B · 2 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- The cycle
- Oldest stock first

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/features/approvals](#page-docs-features-approvals), Next → [/docs/features/materials](#page-docs-features-materials).
- **0 input forms on this page.**

<a id="page-docs-features-khata"></a>

### Money and khata · `/docs/features/khata`

**Public → Docs → Money and khata.** [/docs/features/khata](https://techbuilder.pooniya.com/docs/features/khata) · B · 2 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- The four slices
- How a balance is worked out

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/features/progress](#page-docs-features-progress), Next → [/docs/features/verification](#page-docs-features-verification).
- **0 input forms on this page.**

<a id="page-docs-features-materials"></a>

### Materials · `/docs/features/materials`

**Public → Docs → Materials.** [/docs/features/materials](https://techbuilder.pooniya.com/docs/features/materials) · B · 2 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- The catalogue
- Entries

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/features/fuel](#page-docs-features-fuel), Next → [/docs/features/fleet](#page-docs-features-fleet).
- **0 input forms on this page.**

<a id="page-docs-features-people"></a>

### People and crews · `/docs/features/people`

**Public → Docs → People and crews.** [/docs/features/people](https://techbuilder.pooniya.com/docs/features/people) · B · 3 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Adding a member
- Crews
- Recorded salary

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/features/fleet](#page-docs-features-fleet), Next → [/docs/features/vendors](#page-docs-features-vendors).
- **0 input forms on this page.**

<a id="page-docs-features-progress"></a>

### Daily progress reports · `/docs/features/progress`

**Public → Docs → Daily progress reports.** [/docs/features/progress](https://techbuilder.pooniya.com/docs/features/progress) · B · 2 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- What goes in one
- How far back you can file

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/roles/worker](#page-docs-roles-worker), Next → [/docs/features/khata](#page-docs-features-khata).
- **0 input forms on this page.**

<a id="page-docs-features-vendors"></a>

### Vendors and udhaar · `/docs/features/vendors`

**Public → Docs → Vendors and udhaar.** [/docs/features/vendors](https://techbuilder.pooniya.com/docs/features/vendors) · B · 1 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- What lands on a shop’s account

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/features/people](#page-docs-features-people), Next → [/docs/features/complaints](#page-docs-features-complaints).
- **0 input forms on this page.**

<a id="page-docs-features-verification"></a>

### The two-tick rule · `/docs/features/verification`

**Public → Docs → The two-tick rule.** [/docs/features/verification](https://techbuilder.pooniya.com/docs/features/verification) · B · 1 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Flagging

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Previous → [/docs/features/khata](#page-docs-features-khata), Next → [/docs/features/approvals](#page-docs-features-approvals).
- **0 input forms on this page.**

<a id="page-docs-roles-accountant"></a>

### Accountant · `/docs/roles/accountant`

**Public → Docs → Accountant.** [/docs/roles/accountant](https://techbuilder.pooniya.com/docs/roles/accountant) · B · 4 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Home
- Verify
- Approvals
- Fuel and khata

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Sample video, View larger, Previous → [/docs/roles/supervisor](#page-docs-roles-supervisor), Next → [/docs/roles/driver](#page-docs-roles-driver).
- **0 input forms on this page.**

<a id="page-docs-roles-driver"></a>

### Driver · `/docs/roles/driver`

**Public → Docs → Driver.** [/docs/roles/driver](https://techbuilder.pooniya.com/docs/roles/driver) · B · 4 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Home
- Vehicle and meter
- Fuel
- Damage

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Sample video, View larger, Previous → [/docs/roles/accountant](#page-docs-roles-accountant), Next → [/docs/roles/worker](#page-docs-roles-worker).
- **0 input forms on this page.**

<a id="page-docs-roles-owner"></a>

### Owner · `/docs/roles/owner`

**Public → Docs → Owner.** [/docs/roles/owner](https://techbuilder.pooniya.com/docs/roles/owner) · B · 10 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- A day in the life
- Home
- Sites
- People
- Fleet
- Approvals
- Khata
- Insights
- Reports
- The rest

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Sample video, View larger, Previous → [/docs/roles](#page-docs-roles), Next → [/docs/roles/site-manager](#page-docs-roles-site-manager).
- **0 input forms on this page.**

<a id="page-docs-roles-site-manager"></a>

### Site Manager · `/docs/roles/site-manager`

**Public → Docs → Site Manager.** [/docs/roles/site-manager](https://techbuilder.pooniya.com/docs/roles/site-manager) · B · 8 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- A day in the life
- Home
- Progress
- Expense
- Fuel
- Fleet
- Khata
- People, materials and reports

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Sample video, View larger, Previous → [/docs/roles/owner](#page-docs-roles-owner), Next → [/docs/roles/supervisor](#page-docs-roles-supervisor).
- **0 input forms on this page.**

<a id="page-docs-roles-supervisor"></a>

### Supervisor (Mistri) · `/docs/roles/supervisor`

**Public → Docs → Supervisor (Mistri).** [/docs/roles/supervisor](https://techbuilder.pooniya.com/docs/roles/supervisor) · B · 6 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- A day in the life
- Home
- Progress
- Fuel
- Expense request
- Approvals

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Worker → [/docs/roles/worker](#page-docs-roles-worker), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Sample video, View larger, Previous → [/docs/roles/site-manager](#page-docs-roles-site-manager), Next → [/docs/roles/accountant](#page-docs-roles-accountant).
- **0 input forms on this page.**

<a id="page-docs-roles-worker"></a>

### Worker · `/docs/roles/worker`

**Public → Docs → Worker.** [/docs/roles/worker](https://techbuilder.pooniya.com/docs/roles/worker) · B · 3 sections · 0 forms. [Route source](../web/src/app/docs/%5B...slug%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Home
- Money I have taken
- Asking for money

- **Visible controls and links** → Docs → [/docs](#page-docs), Getting started → [/docs/getting-started](#page-docs-getting-started), Install it on your phone → [/docs/install](#page-docs-install), The six roles → [/docs/roles](#page-docs-roles), Owner → [/docs/roles/owner](#page-docs-roles-owner), Site Manager → [/docs/roles/site-manager](#page-docs-roles-site-manager), Supervisor (Mistri) → [/docs/roles/supervisor](#page-docs-roles-supervisor), Accountant → [/docs/roles/accountant](#page-docs-roles-accountant), Driver → [/docs/roles/driver](#page-docs-roles-driver), Daily progress reports → [/docs/features/progress](#page-docs-features-progress), Money and khata → [/docs/features/khata](#page-docs-features-khata), The two-tick rule → [/docs/features/verification](#page-docs-features-verification), Approvals and requests → [/docs/features/approvals](#page-docs-features-approvals), Fuel → [/docs/features/fuel](#page-docs-features-fuel), Materials → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles → [/docs/features/fleet](#page-docs-features-fleet), People and crews → [/docs/features/people](#page-docs-features-people), Vendors and udhaar → [/docs/features/vendors](#page-docs-features-vendors), Complaints → [/docs/features/complaints](#page-docs-features-complaints), Frequently asked questions → [/docs/faq](#page-docs-faq), Glossary → [/docs/glossary](#page-docs-glossary), Sample video, View larger, Previous → [/docs/roles/driver](#page-docs-roles-driver), Next → [/docs/features/progress](#page-docs-features-progress).
- **0 input forms on this page.**

## Public website pages

<a id="page-public-home"></a>

### Construction Saathi · `/`

**Public → Public website → Construction Saathi.** [/](https://techbuilder.pooniya.com/) · B · 13 sections · 0 forms. [Route source](../web/src/app/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Every working day, on the record.
- Eleven parts of the working day, all in one place
- Daily progress reports
- Money and khata
- Two-tick verification
- Approvals and requests
- Fuel
- Materials
- Fleet and vehicles
- People and crews
- Vendors and udhaar
- Complaints
- Insights and Excel

- **Visible controls and links** → Log in → [/login](#page-login), Sign up → [/get-started](#page-get-started), Daily progress reports, Read more → [/docs/features/progress](#page-docs-features-progress), Money and khata, Read more → [/docs/features/khata](#page-docs-features-khata), Two-tick verification, Read more → [/docs/features/verification](#page-docs-features-verification), Approvals and requests, Read more → [/docs/features/approvals](#page-docs-features-approvals), Fuel, Read more → [/docs/features/fuel](#page-docs-features-fuel), Materials, Read more → [/docs/features/materials](#page-docs-features-materials), Fleet and vehicles, Read more → [/docs/features/fleet](#page-docs-features-fleet), People and crews, Read more → [/docs/features/people](#page-docs-features-people), Vendors and udhaar, Read more → [/docs/features/vendors](#page-docs-features-vendors), Complaints, Read more → [/docs/features/complaints](#page-docs-features-complaints), Insights and Excel, See all features → [/features](#page-features), Read the docs → [/docs](#page-docs).
- **0 input forms on this page.**

<a id="page-contact"></a>

### Talk to us · `/contact`

**Public → Public website → Talk to us.** [/contact](https://techbuilder.pooniya.com/contact) · B · 2 sections · 0 forms. [Route source](../web/src/app/contact/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Who should we call?
- What happens next

- **Visible controls and links** → Call us → External link, WhatsApp → External link, Email us → External link, Next.
- **0 input forms on this page.**

<a id="page-download"></a>

### Download · `/download`

**Public → Public website → Download.** [/download](https://techbuilder.pooniya.com/download) · B · 10 sections · 0 forms. [Route source](../web/src/app/download/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Get the app on your phone
- Sending this to someone else?
- Install it on your phone
- Android — installing the downloaded file
- Android — Chrome
- iPhone and iPad — Safari
- Computer — Chrome or Edge
- After it is installed
- See it working
- Common questions

- **Visible controls and links** → Download for Android → [`/app/construction-saathi.apk`](https://techbuilder.pooniya.com/app/construction-saathi.apk), Add to your iPhone → [`/download#steps-ios`](https://techbuilder.pooniya.com/download#steps-ios), Copy: Copy the link, Sample video, Contact us → [/contact](#page-contact), Get started → [/get-started](#page-get-started).
- **0 input forms on this page.**

<a id="page-features"></a>

### Everything Construction Saathi does · `/features`

**Public → Public website → Everything Construction Saathi does.** [/features](https://techbuilder.pooniya.com/features) · B · 13 sections · 0 forms. [Route source](../web/src/app/features/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Daily progress reports
- Money and khata
- Two-tick verification
- Approvals and requests
- Fuel
- Materials
- Fleet and vehicles
- People and crews
- Vendors and udhaar
- Complaints
- Insights and Excel
- What each role gets
- Our team sets up your company and hands over the owner login — you configure nothing.

- **Visible controls and links** → Read more → [/docs/features/progress](#page-docs-features-progress), Read more → [/docs/features/khata](#page-docs-features-khata), Read more → [/docs/features/verification](#page-docs-features-verification), Read more → [/docs/features/approvals](#page-docs-features-approvals), Read more → [/docs/features/fuel](#page-docs-features-fuel), Read more → [/docs/features/materials](#page-docs-features-materials), Read more → [/docs/features/fleet](#page-docs-features-fleet), Read more → [/docs/features/people](#page-docs-features-people), Read more → [/docs/features/vendors](#page-docs-features-vendors), Read more → [/docs/features/complaints](#page-docs-features-complaints), Read more → [/docs/roles/owner](#page-docs-roles-owner), Read more → [/docs/roles/site-manager](#page-docs-roles-site-manager), Read more → [/docs/roles/supervisor](#page-docs-roles-supervisor), Read more → [/docs/roles/accountant](#page-docs-roles-accountant), Read more → [/docs/roles/driver](#page-docs-roles-driver), Read more → [/docs/roles/worker](#page-docs-roles-worker), Get started → [/get-started](#page-get-started), Docs → [/docs](#page-docs).
- **0 input forms on this page.**

<a id="page-get-started"></a>

### Get started · `/get-started`

**Public → Public website → Get started.** [/get-started](https://techbuilder.pooniya.com/get-started) · B · 2 sections · 1 forms. [Route source](../web/src/app/get-started/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Who should we call?
- What happens next

- **You → Company → Work** → Next validates each step, Back preserves inputs. Send enquiry submits the contact request.
- **Visible controls and links** → Call us → External link, WhatsApp → External link, Email us → External link, Next.
- **Input actions on this URL** → Company enquiry [PUBLIC-ENQUIRY](#form-public-enquiry). An inline form retains this URL unless the action above names another destination.

<a id="page-privacy"></a>

### Privacy Policy · `/privacy`

**Public → Public website → Privacy Policy.** [/privacy](https://techbuilder.pooniya.com/privacy) · B · 8 sections · 0 forms. [Route source](../web/src/app/privacy/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- What we collect
- Who can see it
- Complaints are private
- Where it is kept, and for how long
- Your choices
- Cookies
- Governing law
- Contact

- **Visible controls and links** → Contact us → [/contact](#page-contact).
- **0 input forms on this page.**

<a id="page-roadmap"></a>

### What’s coming next · `/roadmap`

**Public → Public website → What’s coming next.** [/roadmap](https://techbuilder.pooniya.com/roadmap) · B · 0 sections · 0 forms. [Route source](../web/src/app/roadmap/page.tsx)

- **Visible controls and links** → Contact us → [/contact](#page-contact).
- **0 input forms on this page.**

<a id="page-terms"></a>

### Terms and Conditions · `/terms`

**Public → Public website → Terms and Conditions.** [/terms](https://techbuilder.pooniya.com/terms) · B · 11 sections · 0 forms. [Route source](../web/src/app/terms/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- The service
- Accounts and access
- Your data is yours
- What you agree to
- Availability
- Records and accuracy
- Charges
- Ending the arrangement
- Liability
- Governing law
- Contact

- **Visible controls and links** → Contact us → [/contact](#page-contact).
- **0 input forms on this page.**

## System pages

<a id="page-maintenance"></a>

### We’re making a small improvement. · `/maintenance`

**Public → System → We’re making a small improvement..** [/maintenance](https://techbuilder.pooniya.com/maintenance) · B · 1 sections · 0 forms. [Route source](../web/src/app/maintenance/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Where to go from here

- **Visible controls and links** → Try again → [/](#page-public-home), Home → [/](#page-public-home), Features → [/features](#page-features), Docs → [/docs](#page-docs), Contact → [/contact](#page-contact).
- **0 input forms on this page.**

<a id="page-offline"></a>

### No internet · `/~offline`

**Public → System → No internet.** [/~offline](https://techbuilder.pooniya.com/~offline) · B · 1 sections · 0 forms. [Route source](../web/src/app/~offline/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Where to go from here

- **Visible controls and links** → Try again, Home → [/](#page-public-home), Features → [/features](#page-features), Docs → [/docs](#page-docs), Contact → [/contact](#page-contact).
- **0 input forms on this page.**

## Company administration pages

<a id="page-admin"></a>

### Platform admin · `/admin`

**Platform Admin → Company administration → Platform admin.** [Open](https://techbuilder.pooniya.com/admin) · local fixture · L · 4 sections · 3 forms. [Route source](../web/src/app/admin/page.tsx)

The local seed was used to open the platform console and submit Create company. The production console requires a separately provisioned platform admin.

Sections or tabs in order of the observed page and its routed entries

- Companies / Owners / Active owners
- Add a company
- Companies → company row → Owner rows
- Credential handover

- **Add a company → Create company** → Creates the company and first Owner. Credential handover displays temporary password; Copy copies credentials.
- **Companies → company row → Add another owner** → Opens inline Owner form.
- **Owner row → Reset password / Deactivate / Activate** → Action scoped to the selected Owner. Reset opens credential handover.
- **Sign out** → Ends platform session. [/admin/login](#page-admin-login). Form [ADMIN-LOGIN](#form-admin-login).
- **Routed destinations** → [Platform admin sign-in](#page-admin-login).
- **Input actions on this URL** → Add a company [ADMIN-COMPANY](#form-admin-company), Add owner [ADMIN-OWNER](#form-admin-owner), Search companies [ADMIN-SEARCH](#form-admin-search). An inline form retains this URL unless the action above names another destination.

<a id="page-admin-login"></a>

### Platform admin sign-in · `/admin/login`

**Platform Admin → Company administration → Platform admin sign-in.** [/admin/login](https://techbuilder.pooniya.com/admin/login) · B · 1 sections · 1 forms. [Route source](../web/src/app/admin/login/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Platform admin sign-in

- **Visible controls and links** → Show password, Sign in.
- **Input actions on this URL** → Platform admin sign-in [ADMIN-LOGIN](#form-admin-login). An inline form retains this URL unless the action above names another destination.

## Complaints pages

<a id="page-owner-complaints"></a>

### Complaints · `/owner/complaints`

**Owner → Complaints → Complaints.** [/owner/complaints](https://techbuilder.pooniya.com/owner/complaints) · B · 2 sections · 1 forms. [Route source](../web/src/app/owner/complaints/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Complaints list
- Find by number

- **Complaints → Find by number → Find** → Searches current role scope. Result row opens detail in place. Resolve / Delete may appear.
- **Visible controls and links** → Find.
- **Input actions on this URL** → Find by number [SUPPORT-SEARCH](#form-support-search). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-complaints"></a>

### Complaints · `/site-manager/complaints`

**Site Manager → Complaints → Complaints.** [/site-manager/complaints](https://techbuilder.pooniya.com/site-manager/complaints) · B · 3 sections · 2 forms. [Route source](../web/src/app/site-manager/complaints/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Inbox
- My complaints
- Find by number

- **Inbox → complaint row** → Opens detail in place, can resolve eligible assigned complaints.
- **My complaints → Raise a complaint** → Inline Owner-addressed form. Existing complaint row can show Withdraw.
- **Find by number → Find** → Searches current role/tab scope.
- **Visible controls and links** → Inbox, My complaints, Find.
- **Input actions on this URL** → Raise a complaint [SUPPORT-RAISE](#form-support-raise), Find by number [SUPPORT-SEARCH](#form-support-search). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-complaints"></a>

### Complaints · `/accountant/complaints`

**Accountant → Complaints → Complaints.** [/accountant/complaints](https://techbuilder.pooniya.com/accountant/complaints) · B · 2 sections · 1 forms. [Route source](../web/src/app/accountant/complaints/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Complaint box
- My complaints

- **Complaint box → Send complaint** → Recipient selection, complaint narrative, and photos if enabled.
- **My complaints → row** → Tracking details, status, and withdrawal where supported.
- **Visible controls and links** → Site Manager, Owner only (private), Send complaint.
- **Input actions on this URL** → Raise a complaint [SUPPORT-RAISE](#form-support-raise). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-complaints"></a>

### Complaints · `/supervisor/complaints`

**Supervisor → Complaints → Complaints.** [/supervisor/complaints](https://techbuilder.pooniya.com/supervisor/complaints) · B · 2 sections · 1 forms. [Route source](../web/src/app/supervisor/complaints/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Complaint box
- My complaints

- **Complaint box → Send complaint** → Recipient selection, complaint narrative, and photos if enabled.
- **My complaints → row** → Tracking details, status, and withdrawal where supported.
- **Visible controls and links** → Site Manager, Owner only (private), Send complaint.
- **Input actions on this URL** → Raise a complaint [SUPPORT-RAISE](#form-support-raise). An inline form retains this URL unless the action above names another destination.

<a id="page-driver-complaints"></a>

### Complaints · `/driver/complaints`

**Driver → Complaints → Complaints.** [/driver/complaints](https://techbuilder.pooniya.com/driver/complaints) · B · 2 sections · 1 forms. [Route source](../web/src/app/driver/complaints/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Complaint box
- My complaints

- **Complaint box → Send complaint** → Recipient selection, complaint narrative, and photos if enabled.
- **My complaints → row** → Tracking details, status, and withdrawal where supported.
- **Visible controls and links** → Site Manager, Owner only (private), Send complaint.
- **Input actions on this URL** → Raise a complaint [SUPPORT-RAISE](#form-support-raise). An inline form retains this URL unless the action above names another destination.

<a id="page-worker-complaints"></a>

### Complaints · `/worker/complaints`

**Worker → Complaints → Complaints.** [/worker/complaints](https://techbuilder.pooniya.com/worker/complaints) · B · 2 sections · 1 forms. [Route source](../web/src/app/worker/complaints/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Complaint box
- My complaints

- **Complaint box → Send complaint** → Recipient selection, complaint narrative, and photos if enabled.
- **My complaints → row** → Tracking details, status, and withdrawal where supported.
- **Visible controls and links** → Site Manager, Owner only (private), Send complaint.
- **Input actions on this URL** → Raise a complaint [SUPPORT-RAISE](#form-support-raise). An inline form retains this URL unless the action above names another destination.

## Fleet pages

<a id="page-owner-fleet"></a>

### Fleet · `/owner/fleet`

**Owner → Fleet → Fleet.** [/owner/fleet](https://techbuilder.pooniya.com/owner/fleet) · B · 5 sections · 0 forms. [Route source](../web/src/app/owner/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vehicles
- Add a vehicle
- Upcoming
- Vehicle types
- Vehicle change requests

- **Routed destinations** → [Vehicle details (registration and name)](#page-owner-fleet-id), [Add a vehicle](#page-owner-fleet-add-vehicle), [Upcoming](#page-owner-fleet-reminders), [Vehicle types](#page-owner-fleet-types), [Vehicle change requests](#page-owner-fleet-vehicle-change-requests).
- **Visible controls and links** → Add a vehicle, Vehicle types, Vehicle change requests, Upcoming, 8133915523· Abraham → [/owner/fleet/[id]](#page-owner-fleet-id), Rj19 aa11111· Hydro → [`/owner/fleet/01a02faf-aca7-7e58-8d77-06771bc7ecba`](https://techbuilder.pooniya.com/owner/fleet/01a02faf-aca7-7e58-8d77-06771bc7ecba), Rj19 1234· Messy tracktoe → [`/owner/fleet/01a02fae-3805-7328-9dfb-bc27429d3817`](https://techbuilder.pooniya.com/owner/fleet/01a02fae-3805-7328-9dfb-bc27429d3817), Rj19 dd 8906· Jcb1 → [`/owner/fleet/01a02fad-9cd3-7701-88fd-ac08fe32eca0`](https://techbuilder.pooniya.com/owner/fleet/01a02fad-9cd3-7701-88fd-ac08fe32eca0).
- **0 input forms on this page.**

<a id="page-owner-fleet-id"></a>

### Vehicle details (registration and name) · `/owner/fleet/[id]`

**Owner → Fleet → Vehicle details (registration and name).** [/owner/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457](https://techbuilder.pooniya.com/owner/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457) · B · 9 sections · 6 forms. [Route source](../web/src/app/owner/fleet/%5Bid%5D/page.tsx)

Fixture confirmed at `/owner/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Vehicle summary
- Driver
- Analytics
- Fuel
- Logs and trips
- Damage
- Documents
- Reminders
- Actions

- **Driver → Assign / Change** → Select scoped driver, submit or unassign where exposed.
- **Documents → Add document** → Opens in-page form. Document row can open preview or delete.
- **Reminders → Add reminder** → Opens in-page form. Existing reminders provide Active, completion or removal as available.
- **Damage → Resolve** → Opens resolution note controls inline. Closed/resolved issues remain in timeline.
- **Actions → Edit** → Opens display-name edit. Status/delete actions are scoped.
- **Visible controls and links** → Assign, Edit, Unactive (remove vehicle), Mark resolved, Add document, Add reminder, EMI (monthly).
- **Input actions on this URL** → Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fleet-add-vehicle"></a>

### Add a vehicle · `/owner/fleet/add-vehicle`

**Owner → Fleet → Add a vehicle.** [/owner/fleet/add-vehicle](https://techbuilder.pooniya.com/owner/fleet/add-vehicle) · B · 7 sections · 7 forms. [Route source](../web/src/app/owner/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add a vehicle
- Edit vehicle
- Assign or change driver
- Add vehicle document
- Add reminder
- Resolve damage
- Close issue

- **Visible controls and links** → Add vehicle.
- **Input actions on this URL** → Add a vehicle [FLEET-VEHICLE](#form-fleet-vehicle), Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fleet-reminders"></a>

### Upcoming · `/owner/fleet/reminders`

**Owner → Fleet → Upcoming.** [/owner/fleet/reminders](https://techbuilder.pooniya.com/owner/fleet/reminders) · B · 1 sections · 7 forms. [Route source](../web/src/app/owner/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Already late · 1

- **Visible controls and links** → Everything, Late only, Next 7 days, Next 30 days, Next 90 days, Rj19 aa11111 · Hydro → [`/owner/fleet/01a02faf-aca7-7e58-8d77-06771bc7ecba`](https://techbuilder.pooniya.com/owner/fleet/01a02faf-aca7-7e58-8d77-06771bc7ecba).
- **Input actions on this URL** → Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Reminder horizon [FLEET-REMINDER-FILTER](#form-fleet-reminder-filter), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fleet-types"></a>

### Vehicle types · `/owner/fleet/types`

**Owner → Fleet → Vehicle types.** [/owner/fleet/types](https://techbuilder.pooniya.com/owner/fleet/types) · B · 1 sections · 7 forms. [Route source](../web/src/app/owner/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add a vehicle type

- **Visible controls and links** → Add type.
- **Input actions on this URL** → Add a vehicle type [FLEET-TYPE](#form-fleet-type), Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fleet-vehicle-change-requests"></a>

### Vehicle change requests · `/owner/fleet/vehicle-change-requests`

**Owner → Fleet → Vehicle change requests.** [/owner/fleet/vehicle-change-requests](https://techbuilder.pooniya.com/owner/fleet/vehicle-change-requests) · B · 7 sections · 7 forms. [Route source](../web/src/app/owner/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Edit vehicle
- Assign or change driver
- Add vehicle document
- Add reminder
- Resolve damage
- Close issue
- Vehicle change status

- **Visible controls and links** → Pending, Approved, Rejected, All.
- **Input actions on this URL** → Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close), Vehicle change status [FLEET-VCR-FILTER](#form-fleet-vcr-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fleet-driver-id"></a>

### Driver details (driver name) · `/owner/fleet/driver/[id]`

**Owner → Fleet → Driver details (driver name).** [/owner/fleet/driver/01a02daa-bf01-77da-b676-07441a031010](https://techbuilder.pooniya.com/owner/fleet/driver/01a02daa-bf01-77da-b676-07441a031010) · B · 5 sections · 0 forms. [Route source](../web/src/app/owner/fleet/driver/%5Bid%5D/page.tsx)

Fixture confirmed at `/owner/fleet/driver/01a02daa-bf01-77da-b676-07441a031010`. The identifier is data-dependent.

Sections: Driver identity and vehicle → Vehicle logs → Fuel records → Trips → Driver expenses. Each section is read-only.

Sections or tabs in order of the observed page and its routed entries

- Driver identity and vehicle
- Vehicle logs
- Fuel records
- Trips
- Driver expenses

- Read-only content or empty-state presentation. **0 input forms.**

<a id="page-site-manager-fleet"></a>

### Fleet · `/site-manager/fleet`

**Site Manager → Fleet → Fleet.** [/site-manager/fleet](https://techbuilder.pooniya.com/site-manager/fleet) · B · 6 sections · 0 forms. [Route source](../web/src/app/site-manager/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vehicles
- Add a vehicle
- Requests
- Upcoming
- Vehicle types
- Vehicle change requests

- **Routed destinations** → [Vehicle details (registration and name)](#page-site-manager-fleet-id), [Add a vehicle](#page-site-manager-fleet-add-vehicle), [Requests](#page-site-manager-fleet-my-requests), [Upcoming](#page-site-manager-fleet-reminders), [Vehicle types](#page-site-manager-fleet-types), [Vehicle change requests](#page-site-manager-fleet-vehicle-change-requests).
- **Visible controls and links** → Add a vehicle, Vehicle types, Vehicle change requests, Requests, Upcoming, 8133915523· Abraham → [/site-manager/fleet/[id]](#page-site-manager-fleet-id), Rj19 aa11111· Hydro → [`/site-manager/fleet/01a02faf-aca7-7e58-8d77-06771bc7ecba`](https://techbuilder.pooniya.com/site-manager/fleet/01a02faf-aca7-7e58-8d77-06771bc7ecba), Rj19 1234· Messy tracktoe → [`/site-manager/fleet/01a02fae-3805-7328-9dfb-bc27429d3817`](https://techbuilder.pooniya.com/site-manager/fleet/01a02fae-3805-7328-9dfb-bc27429d3817), Rj19 dd 8906· Jcb1 → [`/site-manager/fleet/01a02fad-9cd3-7701-88fd-ac08fe32eca0`](https://techbuilder.pooniya.com/site-manager/fleet/01a02fad-9cd3-7701-88fd-ac08fe32eca0).
- **0 input forms on this page.**

<a id="page-site-manager-fleet-id"></a>

### Vehicle details (registration and name) · `/site-manager/fleet/[id]`

**Site Manager → Fleet → Vehicle details (registration and name).** [/site-manager/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457](https://techbuilder.pooniya.com/site-manager/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457) · B · 9 sections · 6 forms. [Route source](../web/src/app/site-manager/fleet/%5Bid%5D/page.tsx)

Fixture confirmed at `/site-manager/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Vehicle summary
- Driver
- Analytics
- Fuel
- Logs and trips
- Damage
- Documents
- Reminders
- Actions

- **Driver → Assign / Change** → Select scoped driver, submit or unassign where exposed.
- **Documents → Add document** → Opens in-page form. Document row can open preview or delete.
- **Reminders → Add reminder** → Opens in-page form. Existing reminders provide Active, completion or removal as available.
- **Damage → Resolve** → Opens resolution note controls inline. Closed/resolved issues remain in timeline.
- **Actions → Edit** → Opens display-name edit. Status/delete actions are scoped.
- **Visible controls and links** → Assign, Edit, Unactive (remove vehicle), Mark resolved, Add document, Add reminder, EMI (monthly).
- **Input actions on this URL** → Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fleet-add-vehicle"></a>

### Add a vehicle · `/site-manager/fleet/add-vehicle`

**Site Manager → Fleet → Add a vehicle.** [/site-manager/fleet/add-vehicle](https://techbuilder.pooniya.com/site-manager/fleet/add-vehicle) · B · 7 sections · 7 forms. [Route source](../web/src/app/site-manager/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add a vehicle
- Edit vehicle
- Assign or change driver
- Add vehicle document
- Add reminder
- Resolve damage
- Close issue

- **Visible controls and links** → Add vehicle.
- **Input actions on this URL** → Add a vehicle [FLEET-VEHICLE](#form-fleet-vehicle), Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fleet-my-requests"></a>

### Requests · `/site-manager/fleet/my-requests`

**Site Manager → Fleet → Requests.** [/site-manager/fleet/my-requests](https://techbuilder.pooniya.com/site-manager/fleet/my-requests) · B · 1 sections · 7 forms. [Route source](../web/src/app/site-manager/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- New request

- **Visible controls and links** → Send request, Request history.
- **Input actions on this URL** → Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), New request [FLEET-SWITCH](#form-fleet-switch), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fleet-reminders"></a>

### Upcoming · `/site-manager/fleet/reminders`

**Site Manager → Fleet → Upcoming.** [/site-manager/fleet/reminders](https://techbuilder.pooniya.com/site-manager/fleet/reminders) · B · 1 sections · 7 forms. [Route source](../web/src/app/site-manager/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Already late · 1

- **Visible controls and links** → Everything, Late only, Next 7 days, Next 30 days, Next 90 days, Rj19 aa11111 · Hydro → [`/site-manager/fleet/01a02faf-aca7-7e58-8d77-06771bc7ecba`](https://techbuilder.pooniya.com/site-manager/fleet/01a02faf-aca7-7e58-8d77-06771bc7ecba).
- **Input actions on this URL** → Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Reminder horizon [FLEET-REMINDER-FILTER](#form-fleet-reminder-filter), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fleet-types"></a>

### Vehicle types · `/site-manager/fleet/types`

**Site Manager → Fleet → Vehicle types.** [/site-manager/fleet/types](https://techbuilder.pooniya.com/site-manager/fleet/types) · B · 1 sections · 7 forms. [Route source](../web/src/app/site-manager/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add a vehicle type

- **Visible controls and links** → Add type.
- **Input actions on this URL** → Add a vehicle type [FLEET-TYPE](#form-fleet-type), Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fleet-vehicle-change-requests"></a>

### Vehicle change requests · `/site-manager/fleet/vehicle-change-requests`

**Site Manager → Fleet → Vehicle change requests.** [/site-manager/fleet/vehicle-change-requests](https://techbuilder.pooniya.com/site-manager/fleet/vehicle-change-requests) · B · 7 sections · 7 forms. [Route source](../web/src/app/site-manager/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Edit vehicle
- Assign or change driver
- Add vehicle document
- Add reminder
- Resolve damage
- Close issue
- Vehicle change status

- **Visible controls and links** → Pending, Approved, Rejected, All.
- **Input actions on this URL** → Edit vehicle [FLEET-EDIT](#form-fleet-edit), Assign or change driver [FLEET-ALLOT](#form-fleet-allot), Add vehicle document [FLEET-DOC](#form-fleet-doc), Add reminder [FLEET-REMINDER](#form-fleet-reminder), Resolve damage [FLEET-RESOLVE](#form-fleet-resolve), Close issue [FLEET-CLOSE](#form-fleet-close), Vehicle change status [FLEET-VCR-FILTER](#form-fleet-vcr-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fleet-driver-id"></a>

### Driver details (driver name) · `/site-manager/fleet/driver/[id]`

**Site Manager → Fleet → Driver details (driver name).** [/site-manager/fleet/driver/01a02daa-bf01-77da-b676-07441a031010](https://techbuilder.pooniya.com/site-manager/fleet/driver/01a02daa-bf01-77da-b676-07441a031010) · B · 5 sections · 0 forms. [Route source](../web/src/app/site-manager/fleet/driver/%5Bid%5D/page.tsx)

Fixture confirmed at `/site-manager/fleet/driver/01a02daa-bf01-77da-b676-07441a031010`. The identifier is data-dependent.

Sections: Driver identity and vehicle → Vehicle logs → Fuel records → Trips → Driver expenses. Each section is read-only.

Sections or tabs in order of the observed page and its routed entries

- Driver identity and vehicle
- Vehicle logs
- Fuel records
- Trips
- Driver expenses

- Read-only content or empty-state presentation. **0 input forms.**

<a id="page-supervisor-fleet"></a>

### Fleet · `/supervisor/fleet`

**Supervisor → Fleet → Fleet.** [/supervisor/fleet](https://techbuilder.pooniya.com/supervisor/fleet) · B · 1 sections · 1 forms. [Route source](../web/src/app/supervisor/fleet/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Crew vehicles

- **Input actions on this URL** → Assign or change driver [FLEET-ALLOT](#form-fleet-allot). An inline form retains this URL unless the action above names another destination.

<a id="page-driver-damage"></a>

### Damage · `/driver/damage`

**Driver → Fleet → Damage.** [/driver/damage](https://techbuilder.pooniya.com/driver/damage) · B · 2 sections · 2 forms. [Route source](../web/src/app/driver/damage/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Report damage
- Damage reports

- **Visible controls and links** → Report damage.
- **Input actions on this URL** → Report damage [FLEET-DAMAGE](#form-fleet-damage), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-driver-vehicle"></a>

### Vehicle · `/driver/vehicle`

**Driver → Fleet → Vehicle.** [/driver/vehicle](https://techbuilder.pooniya.com/driver/vehicle) · B · 3 sections · 1 forms. [Route source](../web/src/app/driver/vehicle/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Switch vehicle
- New request
- My requests

- **Switch vehicle → Needs approval** → Moves to New request at #request-vehicle and prefills vehicle. Direct Switch appears only for an eligible vehicle.
- **New request → Send request** → Writes vehicle switch request. My requests → pending row → Cancel.
- **Visible controls and links** → Send request.
- **Input actions on this URL** → New request [FLEET-SWITCH](#form-fleet-switch). An inline form retains this URL unless the action above names another destination.

## Fuel pages

<a id="page-owner-fuel"></a>

### Fuel · `/owner/fuel`

**Owner → Fuel → Fuel.** [/owner/fuel](https://techbuilder.pooniya.com/owner/fuel) · B · 15 sections · 1 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site
- Fuel stock in hand
- Fuel actions
- Fuel records
- Today
- This month, per vehicle
- Vehicle analysis
- Buy fuel stock
- Log a fuel fill
- Driver fills
- Match flags
- Issuances
- Issue to vehicle
- Purchases
- Vehicle today — day-wise

- **Routed destinations** → [Vehicle analysis](#page-owner-fuel-analysis), [Buy fuel stock](#page-owner-fuel-buy), [Log a fuel fill](#page-owner-fuel-entry), [Driver fills](#page-owner-fuel-fills), [Match flags](#page-owner-fuel-flags), [Issuances](#page-owner-fuel-issuances), [Issue to vehicle](#page-owner-fuel-issue), [Purchases](#page-owner-fuel-purchases), [Vehicle today — day-wise](#page-owner-fuel-vehicle-day).
- **Visible controls and links** → Buy fuel stock, Issue to vehicle, Log a fuel fill, Purchases, Issuances, Match flags, Vehicle today — day-wise, Driver fills, Vehicle analysis.
- **Input actions on this URL** → Fuel site selector [FUEL-SCOPE](#form-fuel-scope). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fuel-analysis"></a>

### Vehicle analysis · `/owner/fuel/analysis`

**Owner → Fuel → Vehicle analysis.** [/owner/fuel/analysis](https://techbuilder.pooniya.com/owner/fuel/analysis) · B · 1 sections · 1 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Fuel analysis range

- **Visible controls and links** → Last 7 days, Last 30 days, Last 90 days.
- **Input actions on this URL** → Fuel analysis range [FUEL-ANALYSIS-FILTER](#form-fuel-analysis-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fuel-buy"></a>

### Buy fuel stock · `/owner/fuel/buy`

**Owner → Fuel → Buy fuel stock.** [/owner/fuel/buy](https://techbuilder.pooniya.com/owner/fuel/buy) · B · 1 sections · 1 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Buy stock

- **Visible controls and links** → Save, Recent purchases.
- **Input actions on this URL** → Buy fuel stock [FUEL-BUY](#form-fuel-buy). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fuel-entry"></a>

### Log a fuel fill · `/owner/fuel/entry`

**Owner → Fuel → Log a fuel fill.** [/owner/fuel/entry](https://techbuilder.pooniya.com/owner/fuel/entry) · B · 3 sections · 2 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site
- Fuel entry
- Last 7 days

- **Visible controls and links** → Save fuel entry.
- **Input actions on this URL** → Log a fuel fill [FUEL-ENTRY](#form-fuel-entry), Fuel site selector [FUEL-SCOPE](#form-fuel-scope). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fuel-fills"></a>

### Driver fills · `/owner/fuel/fills`

**Owner → Fuel → Driver fills.** [/owner/fuel/fills](https://techbuilder.pooniya.com/owner/fuel/fills) · B · 2 sections · 0 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Driver fills to confirm
- Recently reviewed

- Read-only content or empty-state presentation. **0 input forms.**

<a id="page-owner-fuel-flags"></a>

### Match flags · `/owner/fuel/flags`

**Owner → Fuel → Match flags.** [/owner/fuel/flags](https://techbuilder.pooniya.com/owner/fuel/flags) · B · 1 sections · 1 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Match flags date range

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Match flags date range [FUEL-FLAG-FILTER](#form-fuel-flag-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fuel-issuances"></a>

### Issuances · `/owner/fuel/issuances`

**Owner → Fuel → Issuances.** [/owner/fuel/issuances](https://techbuilder.pooniya.com/owner/fuel/issuances) · B · 1 sections · 1 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Issuances date range

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Issuances date range [FUEL-ISSUE-FILTER](#form-fuel-issue-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fuel-issue"></a>

### Issue to vehicle · `/owner/fuel/issue`

**Owner → Fuel → Issue to vehicle.** [/owner/fuel/issue](https://techbuilder.pooniya.com/owner/fuel/issue) · B · 1 sections · 1 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Issue to vehicle

- **Visible controls and links** → Save, Recent issuances.
- **Input actions on this URL** → Issue to vehicle [FUEL-ISSUE](#form-fuel-issue). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fuel-purchases"></a>

### Purchases · `/owner/fuel/purchases`

**Owner → Fuel → Purchases.** [/owner/fuel/purchases](https://techbuilder.pooniya.com/owner/fuel/purchases) · B · 1 sections · 1 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Purchases date range

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days, Load more.
- **Input actions on this URL** → Purchases date range [FUEL-PURCHASE-FILTER](#form-fuel-purchase-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-fuel-vehicle-day"></a>

### Vehicle today — day-wise · `/owner/fuel/vehicle-day`

**Owner → Fuel → Vehicle today — day-wise.** [/owner/fuel/vehicle-day](https://techbuilder.pooniya.com/owner/fuel/vehicle-day) · B · 1 sections · 1 forms. [Route source](../web/src/app/owner/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vehicle/day filters

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Vehicle/day filters [FUEL-VEHICLE-DAY](#form-fuel-vehicle-day). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel"></a>

### Fuel · `/site-manager/fuel`

**Site Manager → Fuel → Fuel.** [/site-manager/fuel](https://techbuilder.pooniya.com/site-manager/fuel) · B · 14 sections · 1 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Fuel stock in hand
- Fuel actions
- Fuel records
- Today
- This month, per vehicle
- Vehicle analysis
- Buy fuel stock
- Log a fuel fill
- Driver fills
- Match flags
- Issuances
- Issue to vehicle
- Purchases
- Vehicle today — day-wise

- **Routed destinations** → [Vehicle analysis](#page-site-manager-fuel-analysis), [Buy fuel stock](#page-site-manager-fuel-buy), [Log a fuel fill](#page-site-manager-fuel-entry), [Driver fills](#page-site-manager-fuel-fills), [Match flags](#page-site-manager-fuel-flags), [Issuances](#page-site-manager-fuel-issuances), [Issue to vehicle](#page-site-manager-fuel-issue), [Purchases](#page-site-manager-fuel-purchases), [Vehicle today — day-wise](#page-site-manager-fuel-vehicle-day).
- **Visible controls and links** → Buy fuel stock, Issue to vehicle, Log a fuel fill, Purchases, Issuances, Match flags, Vehicle today — day-wise, Driver fills, Vehicle analysis.
- **Input actions on this URL** → Fuel site selector [FUEL-SCOPE](#form-fuel-scope). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel-analysis"></a>

### Vehicle analysis · `/site-manager/fuel/analysis`

**Site Manager → Fuel → Vehicle analysis.** [/site-manager/fuel/analysis](https://techbuilder.pooniya.com/site-manager/fuel/analysis) · B · 2 sections · 1 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Day by day
- Per vehicle — tap for the deep-dive

- **Visible controls and links** → Last 7 days, Last 30 days, Last 90 days.
- **Input actions on this URL** → Fuel analysis range [FUEL-ANALYSIS-FILTER](#form-fuel-analysis-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel-buy"></a>

### Buy fuel stock · `/site-manager/fuel/buy`

**Site Manager → Fuel → Buy fuel stock.** [/site-manager/fuel/buy](https://techbuilder.pooniya.com/site-manager/fuel/buy) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Buy stock

- **Visible controls and links** → Save, Recent purchases.
- **Input actions on this URL** → Buy fuel stock [FUEL-BUY](#form-fuel-buy). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel-entry"></a>

### Log a fuel fill · `/site-manager/fuel/entry`

**Site Manager → Fuel → Log a fuel fill.** [/site-manager/fuel/entry](https://techbuilder.pooniya.com/site-manager/fuel/entry) · B · 3 sections · 2 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site
- Fuel entry
- Last 7 days

- **Visible controls and links** → Save fuel entry.
- **Input actions on this URL** → Log a fuel fill [FUEL-ENTRY](#form-fuel-entry), Fuel site selector [FUEL-SCOPE](#form-fuel-scope). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel-fills"></a>

### Driver fills · `/site-manager/fuel/fills`

**Site Manager → Fuel → Driver fills.** [/site-manager/fuel/fills](https://techbuilder.pooniya.com/site-manager/fuel/fills) · B · 2 sections · 1 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Driver fills to confirm
- Recently reviewed

- **Input actions on this URL** → Review reported driver fill [FUEL-REVIEW](#form-fuel-review). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel-flags"></a>

### Match flags · `/site-manager/fuel/flags`

**Site Manager → Fuel → Match flags.** [/site-manager/fuel/flags](https://techbuilder.pooniya.com/site-manager/fuel/flags) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Match flags date range

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Match flags date range [FUEL-FLAG-FILTER](#form-fuel-flag-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel-issuances"></a>

### Issuances · `/site-manager/fuel/issuances`

**Site Manager → Fuel → Issuances.** [/site-manager/fuel/issuances](https://techbuilder.pooniya.com/site-manager/fuel/issuances) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Issuances date range

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Issuances date range [FUEL-ISSUE-FILTER](#form-fuel-issue-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel-issue"></a>

### Issue to vehicle · `/site-manager/fuel/issue`

**Site Manager → Fuel → Issue to vehicle.** [/site-manager/fuel/issue](https://techbuilder.pooniya.com/site-manager/fuel/issue) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Issue to vehicle

- **Visible controls and links** → Save, Recent issuances.
- **Input actions on this URL** → Issue to vehicle [FUEL-ISSUE](#form-fuel-issue). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel-purchases"></a>

### Purchases · `/site-manager/fuel/purchases`

**Site Manager → Fuel → Purchases.** [/site-manager/fuel/purchases](https://techbuilder.pooniya.com/site-manager/fuel/purchases) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Purchases date range

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Purchases date range [FUEL-PURCHASE-FILTER](#form-fuel-purchase-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-fuel-vehicle-day"></a>

### Vehicle today — day-wise · `/site-manager/fuel/vehicle-day`

**Site Manager → Fuel → Vehicle today — day-wise.** [/site-manager/fuel/vehicle-day](https://techbuilder.pooniya.com/site-manager/fuel/vehicle-day) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vehicle/day filters

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Vehicle/day filters [FUEL-VEHICLE-DAY](#form-fuel-vehicle-day). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-fuel"></a>

### Fuel · `/accountant/fuel`

**Accountant → Fuel → Fuel.** [/accountant/fuel](https://techbuilder.pooniya.com/accountant/fuel) · B · 10 sections · 1 forms. [Route source](../web/src/app/accountant/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Fuel stock in hand
- Fuel records
- Today
- This month, per vehicle
- Vehicle analysis
- Driver fills
- Match flags
- Issuances
- Purchases
- Vehicle today — day-wise

- **Routed destinations** → [Vehicle analysis](#page-accountant-fuel-analysis), [Driver fills](#page-accountant-fuel-fills), [Match flags](#page-accountant-fuel-flags), [Issuances](#page-accountant-fuel-issuances), [Purchases](#page-accountant-fuel-purchases), [Vehicle today — day-wise](#page-accountant-fuel-vehicle-day).
- **Visible controls and links** → Purchases, Issuances, Match flags, Vehicle today — day-wise, Driver fills.
- **Input actions on this URL** → Fuel site selector [FUEL-SCOPE](#form-fuel-scope). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-fuel-analysis"></a>

### Vehicle analysis · `/accountant/fuel/analysis`

**Accountant → Fuel → Vehicle analysis.** [/accountant/fuel/analysis](https://techbuilder.pooniya.com/accountant/fuel/analysis) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Fuel analysis range

- **Visible controls and links** → Last 7 days, Last 30 days, Last 90 days.
- **Input actions on this URL** → Fuel analysis range [FUEL-ANALYSIS-FILTER](#form-fuel-analysis-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-fuel-fills"></a>

### Driver fills · `/accountant/fuel/fills`

**Accountant → Fuel → Driver fills.** [/accountant/fuel/fills](https://techbuilder.pooniya.com/accountant/fuel/fills) · B · 2 sections · 1 forms. [Route source](../web/src/app/accountant/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Driver fills to confirm
- Recently reviewed

- **Input actions on this URL** → Review reported driver fill [FUEL-REVIEW](#form-fuel-review). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-fuel-flags"></a>

### Match flags · `/accountant/fuel/flags`

**Accountant → Fuel → Match flags.** [/accountant/fuel/flags](https://techbuilder.pooniya.com/accountant/fuel/flags) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Match flags date range

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Match flags date range [FUEL-FLAG-FILTER](#form-fuel-flag-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-fuel-issuances"></a>

### Issuances · `/accountant/fuel/issuances`

**Accountant → Fuel → Issuances.** [/accountant/fuel/issuances](https://techbuilder.pooniya.com/accountant/fuel/issuances) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Issuances date range

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Issuances date range [FUEL-ISSUE-FILTER](#form-fuel-issue-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-fuel-purchases"></a>

### Purchases · `/accountant/fuel/purchases`

**Accountant → Fuel → Purchases.** [/accountant/fuel/purchases](https://techbuilder.pooniya.com/accountant/fuel/purchases) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Purchases date range

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Purchases date range [FUEL-PURCHASE-FILTER](#form-fuel-purchase-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-fuel-vehicle-day"></a>

### Vehicle today — day-wise · `/accountant/fuel/vehicle-day`

**Accountant → Fuel → Vehicle today — day-wise.** [/accountant/fuel/vehicle-day](https://techbuilder.pooniya.com/accountant/fuel/vehicle-day) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vehicle/day filters

- **Visible controls and links** → Today, Yesterday, Last 7 days, Last 30 days.
- **Input actions on this URL** → Vehicle/day filters [FUEL-VEHICLE-DAY](#form-fuel-vehicle-day). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-fuel"></a>

### Fuel · `/supervisor/fuel`

**Supervisor → Fuel → Fuel.** [/supervisor/fuel](https://techbuilder.pooniya.com/supervisor/fuel) · B · 5 sections · 0 forms. [Route source](../web/src/app/supervisor/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Fuel stock in hand
- Buy stock
- Driver fills
- Issue to vehicle
- Fuel records

- **Routed destinations** → [Buy stock](#page-supervisor-fuel-buy), [Driver fills](#page-supervisor-fuel-fills), [Issue to vehicle](#page-supervisor-fuel-issue), [Fuel records](#page-supervisor-fuel-records).
- **Visible controls and links** → Buy stock, Issue to vehicle, Fuel records, Driver fills.
- **0 input forms on this page.**

<a id="page-supervisor-fuel-buy"></a>

### Buy stock · `/supervisor/fuel/buy`

**Supervisor → Fuel → Buy stock.** [/supervisor/fuel/buy](https://techbuilder.pooniya.com/supervisor/fuel/buy) · B · 1 sections · 1 forms. [Route source](../web/src/app/supervisor/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Buy fuel stock

- **Visible controls and links** → Save, Recent purchases.
- **Input actions on this URL** → Buy fuel stock [FUEL-BUY](#form-fuel-buy). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-fuel-fills"></a>

### Driver fills · `/supervisor/fuel/fills`

**Supervisor → Fuel → Driver fills.** [/supervisor/fuel/fills](https://techbuilder.pooniya.com/supervisor/fuel/fills) · B · 2 sections · 1 forms. [Route source](../web/src/app/supervisor/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Driver fills to confirm
- Recently reviewed

- **Input actions on this URL** → Review reported driver fill [FUEL-REVIEW](#form-fuel-review). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-fuel-issue"></a>

### Issue to vehicle · `/supervisor/fuel/issue`

**Supervisor → Fuel → Issue to vehicle.** [/supervisor/fuel/issue](https://techbuilder.pooniya.com/supervisor/fuel/issue) · B · 1 sections · 1 forms. [Route source](../web/src/app/supervisor/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Issue to vehicle

- **Visible controls and links** → Save, Recent issuances.
- **Input actions on this URL** → Issue to vehicle [FUEL-ISSUE](#form-fuel-issue). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-fuel-records"></a>

### Fuel records · `/supervisor/fuel/records`

**Supervisor → Fuel → Fuel records.** [/supervisor/fuel/records](https://techbuilder.pooniya.com/supervisor/fuel/records) · B · 3 sections · 1 forms. [Route source](../web/src/app/supervisor/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Purchases
- Issuances
- Day by day

- **Visible controls and links** → Today, Yesterday, Last 7 days.
- **Input actions on this URL** → Fuel stock records [FUEL-RECORD-FILTER](#form-fuel-record-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-driver-fuel"></a>

### Fuel · `/driver/fuel`

**Driver → Fuel → Fuel.** [/driver/fuel](https://techbuilder.pooniya.com/driver/fuel) · B · 3 sections · 1 forms. [Route source](../web/src/app/driver/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Fuel allotted to your vehicle
- Last 7 days
- Fuel

- **Routed destinations** → [Fuel](#page-driver-fuel-self-report).
- **Visible controls and links** → I filled fuel myself.
- **Input actions on this URL** → Fuel allotments to confirm [FUEL-ACK](#form-fuel-ack). An inline form retains this URL unless the action above names another destination.

<a id="page-driver-fuel-self-report"></a>

### Fuel · `/driver/fuel/self-report`

**Driver → Fuel → Fuel.** [/driver/fuel/self-report](https://techbuilder.pooniya.com/driver/fuel/self-report) · B · 1 sections · 1 forms. [Route source](../web/src/app/driver/fuel/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- How much fuel did you receive today?

- **Input actions on this URL** → How much fuel did you receive today? [FUEL-SELF](#form-fuel-self). An inline form retains this URL unless the action above names another destination.

## Gallery pages

<a id="page-owner-gallery"></a>

### Photo gallery · `/owner/gallery`

**Owner → Gallery → Photo gallery.** [/owner/gallery](https://techbuilder.pooniya.com/owner/gallery) · B · 1 sections · 1 forms. [Route source](../web/src/app/owner/gallery/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Gallery filters

- **Input actions on this URL** → Gallery filters [GALLERY-FILTER](#form-gallery-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-gallery"></a>

### Photo gallery · `/site-manager/gallery`

**Site Manager → Gallery → Photo gallery.** [/site-manager/gallery](https://techbuilder.pooniya.com/site-manager/gallery) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/gallery/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Gallery filters

- **Input actions on this URL** → Gallery filters [GALLERY-FILTER](#form-gallery-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-gallery"></a>

### Photo gallery · `/supervisor/gallery`

**Supervisor → Gallery → Photo gallery.** [/supervisor/gallery](https://techbuilder.pooniya.com/supervisor/gallery) · B · 1 sections · 1 forms. [Route source](../web/src/app/supervisor/gallery/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Gallery filters

- **Input actions on this URL** → Gallery filters [GALLERY-FILTER](#form-gallery-filter). An inline form retains this URL unless the action above names another destination.

## Home pages

<a id="page-owner"></a>

### Home · `/owner`

**Owner → Home → Home.** [/owner](https://techbuilder.pooniya.com/owner) · B · 19 sections · 0 forms. [Route source](../web/src/app/owner/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- demo const. com.
- Fuel check
- Daily records — site by site
- Waiting on you
- Fill something in
- Create new
- History & insights
- Complaints
- Fleet
- Fuel
- Photo gallery
- Khata
- Materials
- Notifications
- People
- Profile
- Progress
- Settings
- Sites

- **Routed destinations** → [Complaints](#page-owner-complaints), [Fleet](#page-owner-fleet), [Fuel](#page-owner-fuel), [Photo gallery](#page-owner-gallery), [Khata](#page-owner-khata), [Materials](#page-owner-materials), [Notifications](#page-owner-notifications), [People](#page-owner-people), [Profile](#page-owner-profile), [Progress](#page-owner-progress), [Settings](#page-owner-settings), [Sites](#page-owner-sites).
- **Visible controls and links** → Approvals pending → [/owner/khata/approvals](#page-owner-khata-approvals), Show fuel check, demoSite1 (ds1) → [/owner/sites/[id]](#page-owner-sites-id), View all → [/owner/sites](#page-owner-sites), Money approvals → [/owner/khata/approvals](#page-owner-khata-approvals), Driver fills to check → [/owner/fuel/fills](#page-owner-fuel-fills), Vehicle change requests → [/owner/fleet/vehicle-change-requests](#page-owner-fleet-vehicle-change-requests), Complaints inbox → [/owner/complaints](#page-owner-complaints), Expense entry → [/owner/khata/expense/form](#page-owner-khata-expense-form), Give money → [/owner/khata/give](#page-owner-khata-give), Receive money → [/owner/khata/receive](#page-owner-khata-receive), Give salary → [/owner/khata/salary](#page-owner-khata-salary), Pay a shop → [/owner/khata/vendors/pay](#page-owner-khata-vendors-pay), Progress report → [/owner/progress/report](#page-owner-progress-report), Material entry → [/owner/progress/material](#page-owner-progress-material), Buy fuel stock → [/owner/fuel/buy](#page-owner-fuel-buy), Issue to vehicle → [/owner/fuel/issue](#page-owner-fuel-issue), Log a fuel fill → [/owner/fuel/entry](#page-owner-fuel-entry), Add a member → [/owner/people/add-member](#page-owner-people-add-member), Add a vendor → [/owner/khata/vendors/add](#page-owner-khata-vendors-add), Create a site → [/owner/settings/create-site](#page-owner-settings-create-site), Add a vehicle → [/owner/fleet/add-vehicle](#page-owner-fleet-add-vehicle), Vehicle types → [/owner/fleet/types](#page-owner-fleet-types), Material types → [/owner/materials/types](#page-owner-materials-types), Who holds what → [/owner/khata/rollup](#page-owner-khata-rollup), Fuel analysis → [/owner/fuel/analysis](#page-owner-fuel-analysis), Fuel purchases → [/owner/fuel/purchases](#page-owner-fuel-purchases), Upcoming reminders → [/owner/fleet/reminders](#page-owner-fleet-reminders).
- **0 input forms on this page.**

<a id="page-site-manager"></a>

### Home · `/site-manager`

**Site Manager → Home → Home.** [/site-manager](https://techbuilder.pooniya.com/site-manager) · B · 18 sections · 0 forms. [Route source](../web/src/app/site-manager/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- demo const. com.
- Waiting on you
- Fill something in
- Create new
- History & insights
- Complaints
- Expense entry
- Fleet
- Fuel
- Photo gallery
- Khata
- Materials
- Notifications
- People
- Profile
- Progress
- Settings
- Vendors

- **Routed destinations** → [Complaints](#page-site-manager-complaints), [Expense entry](#page-site-manager-expense), [Fleet](#page-site-manager-fleet), [Fuel](#page-site-manager-fuel), [Photo gallery](#page-site-manager-gallery), [Khata](#page-site-manager-khata), [Materials](#page-site-manager-materials), [Notifications](#page-site-manager-notifications), [People](#page-site-manager-people), [Profile](#page-site-manager-profile), [Progress](#page-site-manager-progress), [Settings](#page-site-manager-settings), [Vendors](#page-site-manager-vendors).
- **0 input forms on this page.**

<a id="page-accountant"></a>

### Home · `/accountant`

**Accountant → Home → Home.** [/accountant](https://techbuilder.pooniya.com/accountant) · B · 18 sections · 0 forms. [Route source](../web/src/app/accountant/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- demo const. com.
- Pending money requests — 4
- Expenses awaiting your tick — 1
- Cash transfers awaiting your tick — 8
- Vendor payments awaiting your tick
- 🚩 Fuel
- Waiting on you
- Fill something in
- Create new
- History & insights
- Complaints
- Fuel
- Khata
- Notifications
- Profile
- My work
- Vendors
- Verify

- **Routed destinations** → [Complaints](#page-accountant-complaints), [Fuel](#page-accountant-fuel), [Khata](#page-accountant-khata), [Notifications](#page-accountant-notifications), [Profile](#page-accountant-profile), [My work](#page-accountant-progress), [Vendors](#page-accountant-vendors), [Verify](#page-accountant-verify).
- **Visible controls and links** → Go to Approvals → (4) → [/accountant/khata/approvals](#page-accountant-khata-approvals), Go to Verification desk → → [/accountant/khata/verify/expenses](#page-accountant-khata-verify-expenses), Go to Verification desk → (8) → [/accountant/khata/verify/transfers](#page-accountant-khata-verify-transfers), Go to Vendors → → [/accountant/khata/vendors](#page-accountant-khata-vendors), Go to Fuel → → [/accountant/fuel/flags](#page-accountant-fuel-flags), Money approvals → [/accountant/khata/approvals](#page-accountant-khata-approvals), Verify expenses → [/accountant/khata/verify/expenses](#page-accountant-khata-verify-expenses), Verify transfers → [/accountant/khata/verify/transfers](#page-accountant-khata-verify-transfers), Driver fills to check → [/accountant/fuel/fills](#page-accountant-fuel-fills), Give money → [/accountant/khata/give](#page-accountant-khata-give), Receive money → [/accountant/khata/receive](#page-accountant-khata-receive), Give salary → [/accountant/khata/salary](#page-accountant-khata-salary), Pay a shop → [/accountant/khata/vendors/pay](#page-accountant-khata-vendors-pay), Raise a complaint → [/accountant/complaints](#page-accountant-complaints), Add a vendor → [/accountant/khata/vendors/add](#page-accountant-khata-vendors-add), Who holds what → [/accountant/khata/rollup](#page-accountant-khata-rollup), Fuel purchases → [/accountant/fuel/purchases](#page-accountant-fuel-purchases).
- **0 input forms on this page.**

<a id="page-supervisor"></a>

### Home · `/supervisor`

**Supervisor → Home → Home.** [/supervisor](https://techbuilder.pooniya.com/supervisor) · B · 16 sections · 0 forms. [Route source](../web/src/app/supervisor/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- demo const. com.
- Today’s work note
- Waiting on you
- Fill something in
- Create new
- History & insights
- Approvals
- Complaints
- Fleet
- Fuel
- Photo gallery
- Khata
- Notifications
- People
- Profile
- Progress

- **Routed destinations** → [Approvals](#page-supervisor-approvals), [Complaints](#page-supervisor-complaints), [Fleet](#page-supervisor-fleet), [Fuel](#page-supervisor-fuel), [Photo gallery](#page-supervisor-gallery), [Khata](#page-supervisor-khata), [Notifications](#page-supervisor-notifications), [People](#page-supervisor-people), [Profile](#page-supervisor-profile), [Progress](#page-supervisor-progress).
- **Visible controls and links** → Driver fills to check, Driver fills to check → [/supervisor/fuel/fills](#page-supervisor-fuel-fills), Crew requests → [/supervisor/approvals](#page-supervisor-approvals), Expense request → [/supervisor/khata/form](#page-supervisor-khata-form), Progress report → [/supervisor/progress/report](#page-supervisor-progress-report), Material entry → [/supervisor/progress/material](#page-supervisor-progress-material), Damage report → [/supervisor/progress/damage](#page-supervisor-progress-damage), Buy fuel stock → [/supervisor/fuel/buy](#page-supervisor-fuel-buy), Issue to vehicle → [/supervisor/fuel/issue](#page-supervisor-fuel-issue), Raise a complaint → [/supervisor/complaints](#page-supervisor-complaints), Add a member → [/supervisor/people/add-member](#page-supervisor-people-add-member), Money I've taken → [/supervisor/khata/my-money](#page-supervisor-khata-my-money), Fuel records → [/supervisor/fuel/records](#page-supervisor-fuel-records).
- **0 input forms on this page.**

<a id="page-driver"></a>

### Home · `/driver`

**Driver → Home → Home.** [/driver](https://techbuilder.pooniya.com/driver) · B · 13 sections · 0 forms. [Route source](../web/src/app/driver/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- demo const. com.
- My vehicle
- My fuel
- Fill something in
- History & insights
- Complaints
- Damage
- Fuel
- Khata
- Notifications
- Profile
- Progress
- Vehicle

- **Routed destinations** → [Complaints](#page-driver-complaints), [Damage](#page-driver-damage), [Fuel](#page-driver-fuel), [Khata](#page-driver-khata), [Notifications](#page-driver-notifications), [Profile](#page-driver-profile), [Progress](#page-driver-progress), [Vehicle](#page-driver-vehicle).
- **Visible controls and links** → Allotted today, To confirm, Expense request → [/driver/khata/form](#page-driver-khata-form), Damage report → [/driver/damage](#page-driver-damage), Meter entry → [/driver/progress](#page-driver-progress), Confirm fuel → [/driver/fuel](#page-driver-fuel), I filled fuel → [/driver/fuel/self-report](#page-driver-fuel-self-report), Change my vehicle → [/driver/vehicle](#page-driver-vehicle), Raise a complaint → [/driver/complaints](#page-driver-complaints), Money I've taken → [/driver/khata/my-money](#page-driver-khata-my-money).
- **0 input forms on this page.**

<a id="page-worker"></a>

### Home · `/worker`

**Worker → Home → Home.** [/worker](https://techbuilder.pooniya.com/worker) · B · 8 sections · 0 forms. [Route source](../web/src/app/worker/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- demo const. com.
- My requests
- Fill something in
- History & insights
- Complaints
- Khata
- Notifications
- Profile

- **Routed destinations** → [Complaints](#page-worker-complaints), [Khata](#page-worker-khata), [Notifications](#page-worker-notifications), [Profile](#page-worker-profile).
- **Visible controls and links** → W1 → [/worker/profile](#page-worker-profile), View all / raise a request → [`/worker/expense`](https://techbuilder.pooniya.com/worker/expense), Expense request → [/worker/khata/form](#page-worker-khata-form), Raise a complaint → [/worker/complaints](#page-worker-complaints), Money I've taken → [/worker/khata/my-money](#page-worker-khata-my-money).
- **0 input forms on this page.**

## Materials pages

<a id="page-owner-materials"></a>

### Materials · `/owner/materials`

**Owner → Materials → Materials.** [/owner/materials](https://techbuilder.pooniya.com/owner/materials) · B · 4 sections · 0 forms. [Route source](../web/src/app/owner/materials/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Materials catalog
- Material entry
- Material history
- Material types

- **Routed destinations** → [Material entry](#page-owner-materials-entry), [Material history](#page-owner-materials-history), [Material types](#page-owner-materials-types).
- **Visible controls and links** → Material types, Material entry.
- **0 input forms on this page.**

<a id="page-owner-materials-entry"></a>

### Material entry · `/owner/materials/entry`

**Owner → Materials → Material entry.** [/owner/materials/entry](https://techbuilder.pooniya.com/owner/materials/entry) · B · 2 sections · 2 forms. [Route source](../web/src/app/owner/materials/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Log material
- Material history filters

- **Visible controls and links** → Recent entries.
- **Input actions on this URL** → Log material [MAT-LOG](#form-mat-log), Material history filters [MAT-HISTORY](#form-mat-history). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-materials-history"></a>

### Material history · `/owner/materials/history`

**Owner → Materials → Material history.** [/owner/materials/history](https://techbuilder.pooniya.com/owner/materials/history) · B · 2 sections · 1 forms. [Route source](../web/src/app/owner/materials/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Summary for this period
- All entries

- **Visible controls and links** → Today, Yesterday, Last 30 days, Last 60 days.
- **Input actions on this URL** → Material history filters [MAT-HISTORY](#form-mat-history). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-materials-types"></a>

### Material types · `/owner/materials/types`

**Owner → Materials → Material types.** [/owner/materials/types](https://techbuilder.pooniya.com/owner/materials/types) · B · 1 sections · 2 forms. [Route source](../web/src/app/owner/materials/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add a material type

- **Visible controls and links** → Add material.
- **Input actions on this URL** → Add material [MAT-TYPE](#form-mat-type), Edit material [MAT-EDIT](#form-mat-edit). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-materials"></a>

### Materials · `/site-manager/materials`

**Site Manager → Materials → Materials.** [/site-manager/materials](https://techbuilder.pooniya.com/site-manager/materials) · B · 4 sections · 0 forms. [Route source](../web/src/app/site-manager/materials/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Materials catalog
- Material entry
- Material history
- Material types

- **Routed destinations** → [Material entry](#page-site-manager-materials-entry), [Material history](#page-site-manager-materials-history), [Material types](#page-site-manager-materials-types).
- **Visible controls and links** → Material types, Material entry, Material history.
- **0 input forms on this page.**

<a id="page-site-manager-materials-entry"></a>

### Material entry · `/site-manager/materials/entry`

**Site Manager → Materials → Material entry.** [/site-manager/materials/entry](https://techbuilder.pooniya.com/site-manager/materials/entry) · B · 2 sections · 2 forms. [Route source](../web/src/app/site-manager/materials/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Log material
- Material history filters

- **Visible controls and links** → Recent entries.
- **Input actions on this URL** → Log material [MAT-LOG](#form-mat-log), Material history filters [MAT-HISTORY](#form-mat-history). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-materials-history"></a>

### Material history · `/site-manager/materials/history`

**Site Manager → Materials → Material history.** [/site-manager/materials/history](https://techbuilder.pooniya.com/site-manager/materials/history) · B · 2 sections · 1 forms. [Route source](../web/src/app/site-manager/materials/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Summary for this period
- All entries

- **Visible controls and links** → Today, Yesterday, Last 30 days, Last 60 days.
- **Input actions on this URL** → Material history filters [MAT-HISTORY](#form-mat-history). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-materials-types"></a>

### Material types · `/site-manager/materials/types`

**Site Manager → Materials → Material types.** [/site-manager/materials/types](https://techbuilder.pooniya.com/site-manager/materials/types) · B · 1 sections · 2 forms. [Route source](../web/src/app/site-manager/materials/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add a material type

- **Visible controls and links** → Add material.
- **Input actions on this URL** → Add material [MAT-TYPE](#form-mat-type), Edit material [MAT-EDIT](#form-mat-edit). An inline form retains this URL unless the action above names another destination.

## My Khata pages

<a id="page-owner-khata"></a>

### Khata · `/owner/khata`

**Owner → My Khata → Khata.** [/owner/khata](https://techbuilder.pooniya.com/owner/khata) · B · 10 sections · 1 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My khata
- Site
- Money
- Approvals
- Expense entry
- Give money (work cash)
- Receive money (work cash)
- Who holds what
- Give salary
- Vendors

- **My khata** → Refresh reloads balance. Show amount / Hide amount switches display of Cash with me, Received, Spent and Given.
- **Money → Give money (work cash)** → Opens Give money on its own URL. [/owner/khata/give](#page-owner-khata-give). Forms [KH-GIVE](#form-kh-give), [KH-SITE](#form-kh-site), [KH-HISTORY-FILTER](#form-kh-history-filter).
- **Money → Receive money (work cash)** → Opens Receive money on its own URL. [/owner/khata/receive](#page-owner-khata-receive). Forms [KH-RECEIVE](#form-kh-receive), [KH-SITE](#form-kh-site), [KH-HISTORY-FILTER](#form-kh-history-filter).
- **Money → Give salary** → Opens salary/personal money entry. [/owner/khata/salary](#page-owner-khata-salary). Forms [KH-SALARY](#form-kh-salary), [KH-SITE](#form-kh-site), [KH-HISTORY-FILTER](#form-kh-history-filter).
- **Money → Who holds what** → Opens work-cash balances. Person row drills into profile detail when linked. [/owner/khata/rollup](#page-owner-khata-rollup). Form [KH-SITE](#form-kh-site).
- **Money → Expense entry** → Owner and Site Manager only. Opens New expense entry and Last 7 days. [/owner/khata/expense](#page-owner-khata-expense). Form [KH-SITE](#form-kh-site).
- **Money → Approvals** → Opens money queue. Vehicle-change shortcut leads to Fleet where offered. [/owner/khata/approvals](#page-owner-khata-approvals). Forms [KH-APPROVE](#form-kh-approve), [KH-SITE](#form-kh-site), [APPROVAL-FILTER](#form-approval-filter).
- **Money → Vendors** → Opens vendor list and payment entry. [/owner/khata/vendors](#page-owner-khata-vendors). Form [KH-SITE](#form-kh-site).
- **Routed destinations** → [Approvals](#page-owner-khata-approvals), [Expense entry](#page-owner-khata-expense), [Give money (work cash)](#page-owner-khata-give), [Receive money (work cash)](#page-owner-khata-receive), [Who holds what](#page-owner-khata-rollup), [Give salary](#page-owner-khata-salary), [Vendors](#page-owner-khata-vendors).
- **Visible controls and links** → Refresh, Show amount, Give money (work cash), Receive money (work cash), Give salary, Who holds what, Expense entry, Approvals, Vendors.
- **Input actions on this URL** → Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-approvals"></a>

### Approvals · `/owner/khata/approvals`

**Owner → My Khata → Approvals.** [/owner/khata/approvals](https://techbuilder.pooniya.com/owner/khata/approvals) · B · 1 sections · 3 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site

- **Visible controls and links** → Pending, Approved, Rejected, All, All sites, demoSite1, Go to Fleet → [/owner/fleet](#page-owner-fleet), Expense request.
- **Input actions on this URL** → Approval decision [KH-APPROVE](#form-kh-approve), Site picker [KH-SITE](#form-kh-site), Approvals filters [APPROVAL-FILTER](#form-approval-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-expense"></a>

### Expense entry · `/owner/khata/expense`

**Owner → My Khata → Expense entry.** [/owner/khata/expense](https://techbuilder.pooniya.com/owner/khata/expense) · B · 4 sections · 1 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site
- Expense
- Last 7 days
- Expense

- **New expense entry** → Opens data entry. [/owner/khata/expense/form](#page-owner-khata-expense-form). Forms [KH-EXPENSE](#form-kh-expense), [KH-SITE](#form-kh-site).
- **Last 7 days → expense row** → Opens expense detail by client state at the same URL.
- **Routed destinations** → [Expense](#page-owner-khata-expense-form).
- **Visible controls and links** → New expense entry.
- **Input actions on this URL** → Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-give"></a>

### Give money (work cash) · `/owner/khata/give`

**Owner → My Khata → Give money (work cash).** [/owner/khata/give](https://techbuilder.pooniya.com/owner/khata/give) · B · 1 sections · 3 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site

- **Give money (work cash)** → Save entry writes GIVE, whose selected recipient is below the caller. History expands inline. View all → All entries. Row → Entry details and Void where eligible.
- **Visible controls and links** → Save entry, History.
- **Input actions on this URL** → Give money (work cash) [KH-GIVE](#form-kh-give), Site picker [KH-SITE](#form-kh-site), Cash entries filters [KH-HISTORY-FILTER](#form-kh-history-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-receive"></a>

### Receive money (work cash) · `/owner/khata/receive`

**Owner → My Khata → Receive money (work cash).** [/owner/khata/receive](https://techbuilder.pooniya.com/owner/khata/receive) · B · 1 sections · 3 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site

- **Receive money (work cash)** → Save entry writes RETURN. Senior records it as lower-ranked person → senior. History → View all → All entries. Row → Entry details; no URL change.
- **Visible controls and links** → Save entry, History.
- **Input actions on this URL** → Receive money (work cash) [KH-RECEIVE](#form-kh-receive), Site picker [KH-SITE](#form-kh-site), Cash entries filters [KH-HISTORY-FILTER](#form-kh-history-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-rollup"></a>

### Who holds what · `/owner/khata/rollup`

**Owner → My Khata → Who holds what.** [/owner/khata/rollup](https://techbuilder.pooniya.com/owner/khata/rollup) · B · 1 sections · 1 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site

- **Visible controls and links** → Abraham Prebor → [/owner/people/[id]](#page-owner-people-id), AC1 → [`/owner/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13`](https://techbuilder.pooniya.com/owner/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13), DR1 → [`/owner/people/01a02daa-bf01-77da-b676-07441a031010`](https://techbuilder.pooniya.com/owner/people/01a02daa-bf01-77da-b676-07441a031010), sm1 → [`/owner/people/01a02da8-3aac-783e-9b08-1d37a594c28b`](https://techbuilder.pooniya.com/owner/people/01a02da8-3aac-783e-9b08-1d37a594c28b), sp1 → [`/owner/people/01a02da9-5e74-726e-a86f-dbda441edc61`](https://techbuilder.pooniya.com/owner/people/01a02da9-5e74-726e-a86f-dbda441edc61), W1 → [`/owner/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3`](https://techbuilder.pooniya.com/owner/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3).
- **Input actions on this URL** → Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-salary"></a>

### Give salary · `/owner/khata/salary`

**Owner → My Khata → Give salary.** [/owner/khata/salary](https://techbuilder.pooniya.com/owner/khata/salary) · B · 1 sections · 3 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site

- **Give salary** → Save entry writes salary with Cash or UPI / Bank. History → View all → entry detail.
- **Visible controls and links** → Save entry, History.
- **Input actions on this URL** → Give salary [KH-SALARY](#form-kh-salary), Site picker [KH-SITE](#form-kh-site), Cash entries filters [KH-HISTORY-FILTER](#form-kh-history-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-vendors"></a>

### Vendors · `/owner/khata/vendors`

**Owner → My Khata → Vendors.** [/owner/khata/vendors](https://techbuilder.pooniya.com/owner/khata/vendors) · B · 4 sections · 1 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site
- Vendors (Udhaar Khata)
- Add vendor
- Record a payment

- **Record a payment** → Opens vendor selector then shared payment form. [/owner/khata/vendors/pay](#page-owner-khata-vendors-pay). Forms [KH-VENDOR-PAY](#form-kh-vendor-pay), [KH-SITE](#form-kh-site).
- **Vendor row → View vendor ledger** → Opens vendor-specific ledger. [/owner/khata/vendors/[vendorId]](#page-owner-khata-vendors-vendorid). Form [KH-SITE](#form-kh-site).
- **Add vendor** → Opens vendor creation. [/owner/khata/vendors/add](#page-owner-khata-vendors-add). Forms [KH-VENDOR](#form-kh-vendor), [KH-SITE](#form-kh-site).
- **Routed destinations** → [Ramdev kirana](#page-owner-khata-vendors-vendorid), [Add vendor](#page-owner-khata-vendors-add), [Record a payment](#page-owner-khata-vendors-pay).
- **Visible controls and links** → Record a payment, Ramdev kirana, Add vendor.
- **Input actions on this URL** → Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-expense-form"></a>

### Expense · `/owner/khata/expense/form`

**Owner → My Khata → Expense.** [/owner/khata/expense/form](https://techbuilder.pooniya.com/owner/khata/expense/form) · B · 1 sections · 2 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site

- **Visible controls and links** → Food, Supplies, Transport, Labour, Repair, Other, Cash, On credit at Vendor, Save expense.
- **Input actions on this URL** → Expense [KH-EXPENSE](#form-kh-expense), Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-vendors-vendorid"></a>

### Ramdev kirana · `/owner/khata/vendors/[vendorId]`

**Owner → My Khata → Ramdev kirana.** [/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87](https://techbuilder.pooniya.com/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87) · B · 2 sections · 1 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Fixture confirmed at `/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Site
- Vendors (Udhaar Khata)

- **Khata / Month-wise** → Shows purchases, payments and balance.
- **Record a payment** → Opens vendor-prefilled payment form. [/owner/khata/vendors/[vendorId]/pay](#page-owner-khata-vendors-vendorid-pay). Forms [KH-VENDOR-PAY](#form-kh-vendor-pay), [KH-SITE](#form-kh-site).
- **History** → Opens vendor history. [/owner/khata/vendors/[vendorId]/history](#page-owner-khata-vendors-vendorid-history). Form [KH-SITE](#form-kh-site).
- **Routed destinations** → [Payment history](#page-owner-khata-vendors-vendorid-history), [Record a payment](#page-owner-khata-vendors-vendorid-pay).
- **Visible controls and links** → Record a payment, Full history.
- **Input actions on this URL** → Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-vendors-add"></a>

### Add vendor · `/owner/khata/vendors/add`

**Owner → My Khata → Add vendor.** [/owner/khata/vendors/add](https://techbuilder.pooniya.com/owner/khata/vendors/add) · B · 2 sections · 2 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site
- Vendors (Udhaar Khata)

- **Input actions on this URL** → Add vendor [KH-VENDOR](#form-kh-vendor), Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-vendors-pay"></a>

### Record a payment · `/owner/khata/vendors/pay`

**Owner → My Khata → Record a payment.** [/owner/khata/vendors/pay](https://techbuilder.pooniya.com/owner/khata/vendors/pay) · B · 2 sections · 2 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site
- Vendors (Udhaar Khata)

- **Input actions on this URL** → Record a payment [KH-VENDOR-PAY](#form-kh-vendor-pay), Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-vendors-vendorid-history"></a>

### Payment history · `/owner/khata/vendors/[vendorId]/history`

**Owner → My Khata → Payment history.** [/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history](https://techbuilder.pooniya.com/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history) · B · 4 sections · 1 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Fixture confirmed at `/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Ramdev kirana · Full history
- Site
- Vendors (Udhaar Khata)
- Full history

- **Visible controls and links** → 3 months, 6 months, 12 months, All, Everything, Bought on credit, We paid, Vendor gave us.
- **Input actions on this URL** → Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-khata-vendors-vendorid-pay"></a>

### Record a payment · `/owner/khata/vendors/[vendorId]/pay`

**Owner → My Khata → Record a payment.** [/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay](https://techbuilder.pooniya.com/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay) · B · 2 sections · 2 forms. [Route source](../web/src/app/owner/khata/%5B%5B...section%5D%5D/page.tsx)

Fixture confirmed at `/owner/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Site
- Vendors (Udhaar Khata)

- **Visible controls and links** → We paid the vendor, Vendor gave us money, Save payment.
- **Input actions on this URL** → Record a payment [KH-VENDOR-PAY](#form-kh-vendor-pay), Site picker [KH-SITE](#form-kh-site). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-expense"></a>

### Expense entry · `/site-manager/expense`

**Site Manager → My Khata → Expense entry.** [/site-manager/expense](https://techbuilder.pooniya.com/site-manager/expense) · B · 2 sections · 1 forms. [Route source](../web/src/app/site-manager/expense/page.tsx)

Legacy standalone mount. Forms and rows share their IDs with My Khata. The expense modal-style subpage stays here; Vendors and Verify controls may move to the canonical Khata URLs.

Sections or tabs in order of the observed page and its routed entries

- Expense
- Last 7 days

- **New expense entry** → Opens the same expense form inline on the Site Manager legacy page.
- **Last 7 days → expense row** → Opens expense detail on the same URL.
- **Visible controls and links** → New expense entry.
- **Input actions on this URL** → Expense [KH-EXPENSE](#form-kh-expense). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-khata"></a>

### Khata · `/site-manager/khata`

**Site Manager → My Khata → Khata.** [/site-manager/khata](https://techbuilder.pooniya.com/site-manager/khata) · B · 9 sections · 0 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My khata
- Money
- Approvals
- Expense entry
- Give money (work cash)
- Receive money (work cash)
- Who holds what
- Give salary
- Vendors

- **My khata** → Refresh reloads balance. Show amount / Hide amount switches display of Cash with me, Received, Spent and Given.
- **Money → Give money (work cash)** → Opens Give money on its own URL. [/site-manager/khata/give](#page-site-manager-khata-give). Forms [KH-GIVE](#form-kh-give), [KH-HISTORY-FILTER](#form-kh-history-filter).
- **Money → Receive money (work cash)** → Opens Receive money on its own URL. [/site-manager/khata/receive](#page-site-manager-khata-receive). Forms [KH-RECEIVE](#form-kh-receive), [KH-HISTORY-FILTER](#form-kh-history-filter).
- **Money → Give salary** → Opens salary/personal money entry. [/site-manager/khata/salary](#page-site-manager-khata-salary). Forms [KH-SALARY](#form-kh-salary), [KH-HISTORY-FILTER](#form-kh-history-filter).
- **Money → Who holds what** → Opens work-cash balances. Person row drills into profile detail when linked. [/site-manager/khata/rollup](#page-site-manager-khata-rollup).
- **Money → Expense entry** → Owner and Site Manager only. Opens New expense entry and Last 7 days. [/site-manager/khata/expense](#page-site-manager-khata-expense).
- **Money → Approvals** → Opens money queue. Vehicle-change shortcut leads to Fleet where offered. [/site-manager/khata/approvals](#page-site-manager-khata-approvals). Forms [KH-APPROVE](#form-kh-approve), [APPROVAL-FILTER](#form-approval-filter).
- **Money → Vendors** → Opens vendor list and payment entry. [/site-manager/khata/vendors](#page-site-manager-khata-vendors).
- **Routed destinations** → [Approvals](#page-site-manager-khata-approvals), [Expense entry](#page-site-manager-khata-expense), [Give money (work cash)](#page-site-manager-khata-give), [Receive money (work cash)](#page-site-manager-khata-receive), [Who holds what](#page-site-manager-khata-rollup), [Give salary](#page-site-manager-khata-salary), [Vendors](#page-site-manager-khata-vendors).
- **Visible controls and links** → Refresh, Show amount, Give money (work cash), Receive money (work cash), Give salary, Who holds what, Expense entry, Approvals, Vendors.
- **0 input forms on this page.**

<a id="page-site-manager-vendors"></a>

### Vendors · `/site-manager/vendors`

**Site Manager → My Khata → Vendors.** [/site-manager/vendors](https://techbuilder.pooniya.com/site-manager/vendors) · B · 3 sections · 0 forms. [Route source](../web/src/app/site-manager/vendors/page.tsx)

Legacy standalone mount. Forms and rows share their IDs with My Khata. The expense modal-style subpage stays here; Vendors and Verify controls may move to the canonical Khata URLs.

Sections or tabs in order of the observed page and its routed entries

- Vendors
- Vendors (Udhaar Khata)
- Vendors

- **Visible controls and links** → Record a payment, Ramdev kirana, Add vendor.
- **0 input forms on this page.**

<a id="page-site-manager-khata-approvals"></a>

### Approvals · `/site-manager/khata/approvals`

**Site Manager → My Khata → Approvals.** [/site-manager/khata/approvals](https://techbuilder.pooniya.com/site-manager/khata/approvals) · B · 2 sections · 2 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Approval decision
- Approvals filters

- **Visible controls and links** → Pending, Approved, Rejected, All, Go to Fleet → [/site-manager/fleet](#page-site-manager-fleet), Expense request.
- **Input actions on this URL** → Approval decision [KH-APPROVE](#form-kh-approve), Approvals filters [APPROVAL-FILTER](#form-approval-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-khata-expense"></a>

### Expense entry · `/site-manager/khata/expense`

**Site Manager → My Khata → Expense entry.** [/site-manager/khata/expense](https://techbuilder.pooniya.com/site-manager/khata/expense) · B · 2 sections · 0 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Expense
- Last 7 days

- **New expense entry** → Opens data entry. [/site-manager/khata/expense/form](#page-site-manager-khata-expense-form). Form [KH-EXPENSE](#form-kh-expense).
- **Last 7 days → expense row** → Opens expense detail by client state at the same URL.
- **Routed destinations** → [Expense](#page-site-manager-khata-expense-form).
- **Visible controls and links** → New expense entry.
- **0 input forms on this page.**

<a id="page-site-manager-khata-give"></a>

### Give money (work cash) · `/site-manager/khata/give`

**Site Manager → My Khata → Give money (work cash).** [/site-manager/khata/give](https://techbuilder.pooniya.com/site-manager/khata/give) · B · 2 sections · 2 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Give money (work cash)
- Cash entries filters

- **Give money (work cash)** → Save entry writes GIVE, whose selected recipient is below the caller. History expands inline. View all → All entries. Row → Entry details and Void where eligible.
- **Input actions on this URL** → Give money (work cash) [KH-GIVE](#form-kh-give), Cash entries filters [KH-HISTORY-FILTER](#form-kh-history-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-khata-receive"></a>

### Receive money (work cash) · `/site-manager/khata/receive`

**Site Manager → My Khata → Receive money (work cash).** [/site-manager/khata/receive](https://techbuilder.pooniya.com/site-manager/khata/receive) · B · 2 sections · 2 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Receive money (work cash)
- Cash entries filters

- **Receive money (work cash)** → Save entry writes RETURN. Senior records it as lower-ranked person → senior. History → View all → All entries. Row → Entry details; no URL change.
- **Visible controls and links** → Save entry, History.
- **Input actions on this URL** → Receive money (work cash) [KH-RECEIVE](#form-kh-receive), Cash entries filters [KH-HISTORY-FILTER](#form-kh-history-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-khata-rollup"></a>

### Who holds what · `/site-manager/khata/rollup`

**Site Manager → My Khata → Who holds what.** [/site-manager/khata/rollup](https://techbuilder.pooniya.com/site-manager/khata/rollup) · B · 0 sections · 0 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

- **Visible controls and links** → Abraham Prebor → [/site-manager/people/[id]](#page-site-manager-people-id), AC1 → [`/site-manager/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13`](https://techbuilder.pooniya.com/site-manager/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13), DR1 → [`/site-manager/people/01a02daa-bf01-77da-b676-07441a031010`](https://techbuilder.pooniya.com/site-manager/people/01a02daa-bf01-77da-b676-07441a031010), sm1 → [`/site-manager/people/01a02da8-3aac-783e-9b08-1d37a594c28b`](https://techbuilder.pooniya.com/site-manager/people/01a02da8-3aac-783e-9b08-1d37a594c28b), sp1 → [`/site-manager/people/01a02da9-5e74-726e-a86f-dbda441edc61`](https://techbuilder.pooniya.com/site-manager/people/01a02da9-5e74-726e-a86f-dbda441edc61), W1 → [`/site-manager/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3`](https://techbuilder.pooniya.com/site-manager/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3).
- **0 input forms on this page.**

<a id="page-site-manager-khata-salary"></a>

### Give salary · `/site-manager/khata/salary`

**Site Manager → My Khata → Give salary.** [/site-manager/khata/salary](https://techbuilder.pooniya.com/site-manager/khata/salary) · B · 2 sections · 2 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Give salary
- Cash entries filters

- **Give salary** → Save entry writes salary with Cash or UPI / Bank. History → View all → entry detail.
- **Visible controls and links** → Save entry, History.
- **Input actions on this URL** → Give salary [KH-SALARY](#form-kh-salary), Cash entries filters [KH-HISTORY-FILTER](#form-kh-history-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-khata-vendors"></a>

### Vendors · `/site-manager/khata/vendors`

**Site Manager → My Khata → Vendors.** [/site-manager/khata/vendors](https://techbuilder.pooniya.com/site-manager/khata/vendors) · B · 3 sections · 0 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)
- Add vendor
- Record a payment

- **Record a payment** → Opens vendor selector then shared payment form. [/site-manager/khata/vendors/pay](#page-site-manager-khata-vendors-pay). Form [KH-VENDOR-PAY](#form-kh-vendor-pay).
- **Vendor row → View vendor ledger** → Opens vendor-specific ledger. [/site-manager/khata/vendors/[vendorId]](#page-site-manager-khata-vendors-vendorid).
- **Add vendor** → Opens vendor creation. [/site-manager/khata/vendors/add](#page-site-manager-khata-vendors-add). Form [KH-VENDOR](#form-kh-vendor).
- **Routed destinations** → [Ramdev kirana](#page-site-manager-khata-vendors-vendorid), [Add vendor](#page-site-manager-khata-vendors-add), [Record a payment](#page-site-manager-khata-vendors-pay).
- **Visible controls and links** → Record a payment, Ramdev kirana, Add vendor.
- **0 input forms on this page.**

<a id="page-site-manager-khata-expense-form"></a>

### Expense · `/site-manager/khata/expense/form`

**Site Manager → My Khata → Expense.** [/site-manager/khata/expense/form](https://techbuilder.pooniya.com/site-manager/khata/expense/form) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Expense

- **Visible controls and links** → Food, Supplies, Transport, Labour, Repair, Other, Cash, On credit at Vendor, Save expense.
- **Input actions on this URL** → Expense [KH-EXPENSE](#form-kh-expense). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-khata-vendors-vendorid"></a>

### Ramdev kirana · `/site-manager/khata/vendors/[vendorId]`

**Site Manager → My Khata → Ramdev kirana.** [/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87](https://techbuilder.pooniya.com/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87) · B · 1 sections · 0 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Fixture confirmed at `/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)

- **Khata / Month-wise** → Shows purchases, payments and balance.
- **Record a payment** → Opens vendor-prefilled payment form. [/site-manager/khata/vendors/[vendorId]/pay](#page-site-manager-khata-vendors-vendorid-pay). Form [KH-VENDOR-PAY](#form-kh-vendor-pay).
- **History** → Opens vendor history. [/site-manager/khata/vendors/[vendorId]/history](#page-site-manager-khata-vendors-vendorid-history).
- **Routed destinations** → [Payment history](#page-site-manager-khata-vendors-vendorid-history), [Record a payment](#page-site-manager-khata-vendors-vendorid-pay).
- **Visible controls and links** → Record a payment, Full history.
- **0 input forms on this page.**

<a id="page-site-manager-khata-vendors-add"></a>

### Add vendor · `/site-manager/khata/vendors/add`

**Site Manager → My Khata → Add vendor.** [/site-manager/khata/vendors/add](https://techbuilder.pooniya.com/site-manager/khata/vendors/add) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)

- **Input actions on this URL** → Add vendor [KH-VENDOR](#form-kh-vendor). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-khata-vendors-pay"></a>

### Record a payment · `/site-manager/khata/vendors/pay`

**Site Manager → My Khata → Record a payment.** [/site-manager/khata/vendors/pay](https://techbuilder.pooniya.com/site-manager/khata/vendors/pay) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)

- **Input actions on this URL** → Record a payment [KH-VENDOR-PAY](#form-kh-vendor-pay). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-khata-vendors-vendorid-history"></a>

### Payment history · `/site-manager/khata/vendors/[vendorId]/history`

**Site Manager → My Khata → Payment history.** [/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history](https://techbuilder.pooniya.com/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history) · B · 3 sections · 0 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Fixture confirmed at `/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Ramdev kirana · Full history
- Vendors (Udhaar Khata)
- Full history

- **Visible controls and links** → 3 months, 6 months, 12 months, All, Everything, Bought on credit, We paid, Vendor gave us.
- **0 input forms on this page.**

<a id="page-site-manager-khata-vendors-vendorid-pay"></a>

### Record a payment · `/site-manager/khata/vendors/[vendorId]/pay`

**Site Manager → My Khata → Record a payment.** [/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay](https://techbuilder.pooniya.com/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/khata/%5B%5B...section%5D%5D/page.tsx)

Fixture confirmed at `/site-manager/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)

- **Visible controls and links** → We paid the vendor, Vendor gave us money, Save payment.
- **Input actions on this URL** → Record a payment [KH-VENDOR-PAY](#form-kh-vendor-pay). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata"></a>

### Khata · `/accountant/khata`

**Accountant → My Khata → Khata.** [/accountant/khata](https://techbuilder.pooniya.com/accountant/khata) · B · 9 sections · 0 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My khata
- Money
- Approvals
- Give money (work cash)
- Receive money (work cash)
- Who holds what
- Give salary
- Vendors
- Verify

- **My khata** → Refresh reloads balance. Show amount / Hide amount switches display of Cash with me, Received, Spent and Given.
- **Money → Give money (work cash)** → Opens Give money on its own URL. [/accountant/khata/give](#page-accountant-khata-give). Forms [KH-GIVE](#form-kh-give), [KH-HISTORY-FILTER](#form-kh-history-filter).
- **Money → Receive money (work cash)** → Opens Receive money on its own URL. [/accountant/khata/receive](#page-accountant-khata-receive). Forms [KH-RECEIVE](#form-kh-receive), [KH-HISTORY-FILTER](#form-kh-history-filter).
- **Money → Give salary** → Opens salary/personal money entry. [/accountant/khata/salary](#page-accountant-khata-salary). Forms [KH-SALARY](#form-kh-salary), [KH-HISTORY-FILTER](#form-kh-history-filter).
- **Money → Who holds what** → Opens work-cash balances. Person row drills into profile detail when linked. [/accountant/khata/rollup](#page-accountant-khata-rollup).
- **Money → Approvals** → Opens money queue. Vehicle-change shortcut leads to Fleet where offered. [/accountant/khata/approvals](#page-accountant-khata-approvals). Forms [KH-APPROVE](#form-kh-approve), [KH-FLAG](#form-kh-flag), [APPROVAL-FILTER](#form-approval-filter).
- **Money → Verify** → Accountant only. Opens Verification desk. [/accountant/khata/verify](#page-accountant-khata-verify). Forms [KH-FLAG](#form-kh-flag), [KH-VERIFY-FILTER](#form-kh-verify-filter).
- **Money → Vendors** → Opens vendor list and payment entry. [/accountant/khata/vendors](#page-accountant-khata-vendors).
- **Routed destinations** → [Approvals](#page-accountant-khata-approvals), [Give money (work cash)](#page-accountant-khata-give), [Receive money (work cash)](#page-accountant-khata-receive), [Who holds what](#page-accountant-khata-rollup), [Give salary](#page-accountant-khata-salary), [Vendors](#page-accountant-khata-vendors), [Verify](#page-accountant-khata-verify).
- **Visible controls and links** → Refresh, Show amount, Give money (work cash), Receive money (work cash), Give salary, Who holds what, Approvals, Verify, Vendors.
- **0 input forms on this page.**

<a id="page-accountant-vendors"></a>

### Vendors · `/accountant/vendors`

**Accountant → My Khata → Vendors.** [/accountant/vendors](https://techbuilder.pooniya.com/accountant/vendors) · B · 1 sections · 0 forms. [Route source](../web/src/app/accountant/vendors/page.tsx)

Legacy standalone mount. Forms and rows share their IDs with My Khata. The expense modal-style subpage stays here; Vendors and Verify controls may move to the canonical Khata URLs.

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)

- **Visible controls and links** → Record a payment, Ramdev kirana, Add vendor.
- **0 input forms on this page.**

<a id="page-accountant-verify"></a>

### Verify · `/accountant/verify`

**Accountant → My Khata → Verify.** [/accountant/verify](https://techbuilder.pooniya.com/accountant/verify) · B · 1 sections · 2 forms. [Route source](../web/src/app/accountant/verify/page.tsx)

Legacy standalone mount. Forms and rows share their IDs with My Khata. The expense modal-style subpage stays here; Vendors and Verify controls may move to the canonical Khata URLs.

Sections or tabs in order of the observed page and its routed entries

- Verification desk

- **Visible controls and links** → Expenses awaiting your tick, Cash transfers awaiting your tick, Salary verification, Vendor payments awaiting your tick.
- **Input actions on this URL** → Verification flag [KH-FLAG](#form-kh-flag), Verification queue filters [KH-VERIFY-FILTER](#form-kh-verify-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-approvals"></a>

### Approvals · `/accountant/khata/approvals`

**Accountant → My Khata → Approvals.** [/accountant/khata/approvals](https://techbuilder.pooniya.com/accountant/khata/approvals) · B · 3 sections · 3 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Approval decision
- Verification flag
- Approvals filters

- **Visible controls and links** → Pending, Approved, Rejected, All, Go to Fleet → [/site-manager/fleet](#page-site-manager-fleet), Expense request.
- **Input actions on this URL** → Approval decision [KH-APPROVE](#form-kh-approve), Verification flag [KH-FLAG](#form-kh-flag), Approvals filters [APPROVAL-FILTER](#form-approval-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-give"></a>

### Give money (work cash) · `/accountant/khata/give`

**Accountant → My Khata → Give money (work cash).** [/accountant/khata/give](https://techbuilder.pooniya.com/accountant/khata/give) · B · 2 sections · 2 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Give money (work cash)
- Cash entries filters

- **Give money (work cash)** → Save entry writes GIVE, whose selected recipient is below the caller. History expands inline. View all → All entries. Row → Entry details and Void where eligible.
- **Input actions on this URL** → Give money (work cash) [KH-GIVE](#form-kh-give), Cash entries filters [KH-HISTORY-FILTER](#form-kh-history-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-receive"></a>

### Receive money (work cash) · `/accountant/khata/receive`

**Accountant → My Khata → Receive money (work cash).** [/accountant/khata/receive](https://techbuilder.pooniya.com/accountant/khata/receive) · B · 2 sections · 2 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Receive money (work cash)
- Cash entries filters

- **Receive money (work cash)** → Save entry writes RETURN. Senior records it as lower-ranked person → senior. History → View all → All entries. Row → Entry details; no URL change.
- **Visible controls and links** → Save entry, History.
- **Input actions on this URL** → Receive money (work cash) [KH-RECEIVE](#form-kh-receive), Cash entries filters [KH-HISTORY-FILTER](#form-kh-history-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-rollup"></a>

### Who holds what · `/accountant/khata/rollup`

**Accountant → My Khata → Who holds what.** [/accountant/khata/rollup](https://techbuilder.pooniya.com/accountant/khata/rollup) · B · 0 sections · 0 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

- **Visible controls and links** → Abraham Prebor → [`/accountant/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb`](https://techbuilder.pooniya.com/accountant/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb), AC1 → [`/accountant/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13`](https://techbuilder.pooniya.com/accountant/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13), DR1 → [`/accountant/people/01a02daa-bf01-77da-b676-07441a031010`](https://techbuilder.pooniya.com/accountant/people/01a02daa-bf01-77da-b676-07441a031010), sm1 → [`/accountant/people/01a02da8-3aac-783e-9b08-1d37a594c28b`](https://techbuilder.pooniya.com/accountant/people/01a02da8-3aac-783e-9b08-1d37a594c28b), sp1 → [`/accountant/people/01a02da9-5e74-726e-a86f-dbda441edc61`](https://techbuilder.pooniya.com/accountant/people/01a02da9-5e74-726e-a86f-dbda441edc61), W1 → [`/accountant/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3`](https://techbuilder.pooniya.com/accountant/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3).
- **0 input forms on this page.**

<a id="page-accountant-khata-salary"></a>

### Give salary · `/accountant/khata/salary`

**Accountant → My Khata → Give salary.** [/accountant/khata/salary](https://techbuilder.pooniya.com/accountant/khata/salary) · B · 2 sections · 2 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Give salary
- Cash entries filters

- **Give salary** → Save entry writes salary with Cash or UPI / Bank. History → View all → entry detail.
- **Visible controls and links** → Save entry, History.
- **Input actions on this URL** → Give salary [KH-SALARY](#form-kh-salary), Cash entries filters [KH-HISTORY-FILTER](#form-kh-history-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-vendors"></a>

### Vendors · `/accountant/khata/vendors`

**Accountant → My Khata → Vendors.** [/accountant/khata/vendors](https://techbuilder.pooniya.com/accountant/khata/vendors) · B · 3 sections · 0 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)
- Add vendor
- Record a payment

- **Record a payment** → Opens vendor selector then shared payment form. [/accountant/khata/vendors/pay](#page-accountant-khata-vendors-pay). Form [KH-VENDOR-PAY](#form-kh-vendor-pay).
- **Vendor row → View vendor ledger** → Opens vendor-specific ledger. [/accountant/khata/vendors/[vendorId]](#page-accountant-khata-vendors-vendorid).
- **Add vendor** → Opens vendor creation. [/accountant/khata/vendors/add](#page-accountant-khata-vendors-add). Form [KH-VENDOR](#form-kh-vendor).
- **Routed destinations** → [Ramdev kirana](#page-accountant-khata-vendors-vendorid), [Add vendor](#page-accountant-khata-vendors-add), [Record a payment](#page-accountant-khata-vendors-pay).
- **Visible controls and links** → Record a payment, Ramdev kirana, Add vendor.
- **0 input forms on this page.**

<a id="page-accountant-khata-verify"></a>

### Verify · `/accountant/khata/verify`

**Accountant → My Khata → Verify.** [/accountant/khata/verify](https://techbuilder.pooniya.com/accountant/khata/verify) · B · 5 sections · 2 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Verification desk
- Expenses awaiting your tick
- Salary verification
- Cash transfers awaiting your tick
- Vendor payments awaiting your tick

- **Expenses awaiting your tick** → Opens queue. Choose an eligible row and use Verify or Flag. [/accountant/khata/verify/expenses](#page-accountant-khata-verify-expenses). Forms [KH-FLAG](#form-kh-flag), [KH-VERIFY-FILTER](#form-kh-verify-filter).
- **Cash transfers awaiting your tick** → Opens queue. Choose an eligible row and use Verify or Flag. [/accountant/khata/verify/transfers](#page-accountant-khata-verify-transfers). Forms [KH-FLAG](#form-kh-flag), [KH-VERIFY-FILTER](#form-kh-verify-filter).
- **Salary verification** → Opens queue. Choose an eligible row and use Verify or Flag. [/accountant/khata/verify/salary](#page-accountant-khata-verify-salary). Form [KH-VERIFY-FILTER](#form-kh-verify-filter).
- **Vendor payments awaiting your tick** → Opens queue. Choose an eligible row and use Verify or Flag. [/accountant/khata/verify/vendor-payments](#page-accountant-khata-verify-vendor-payments). Form [KH-VERIFY-FILTER](#form-kh-verify-filter).
- **Routed destinations** → [Expenses awaiting your tick](#page-accountant-khata-verify-expenses), [Salary verification](#page-accountant-khata-verify-salary), [Cash transfers awaiting your tick](#page-accountant-khata-verify-transfers), [Vendor payments awaiting your tick](#page-accountant-khata-verify-vendor-payments).
- **Visible controls and links** → Expenses awaiting your tick, Cash transfers awaiting your tick, Salary verification, Vendor payments awaiting your tick.
- **Input actions on this URL** → Verification flag [KH-FLAG](#form-kh-flag), Verification queue filters [KH-VERIFY-FILTER](#form-kh-verify-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-vendors-vendorid"></a>

### Ramdev kirana · `/accountant/khata/vendors/[vendorId]`

**Accountant → My Khata → Ramdev kirana.** [/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87](https://techbuilder.pooniya.com/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87) · B · 1 sections · 0 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Fixture confirmed at `/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)

- **Khata / Month-wise** → Shows purchases, payments and balance.
- **Record a payment** → Opens vendor-prefilled payment form. [/accountant/khata/vendors/[vendorId]/pay](#page-accountant-khata-vendors-vendorid-pay). Form [KH-VENDOR-PAY](#form-kh-vendor-pay).
- **History** → Opens vendor history. [/accountant/khata/vendors/[vendorId]/history](#page-accountant-khata-vendors-vendorid-history).
- **Routed destinations** → [Payment history](#page-accountant-khata-vendors-vendorid-history), [Record a payment](#page-accountant-khata-vendors-vendorid-pay).
- **Visible controls and links** → Record a payment, Full history.
- **0 input forms on this page.**

<a id="page-accountant-khata-vendors-add"></a>

### Add vendor · `/accountant/khata/vendors/add`

**Accountant → My Khata → Add vendor.** [/accountant/khata/vendors/add](https://techbuilder.pooniya.com/accountant/khata/vendors/add) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)

- **Input actions on this URL** → Add vendor [KH-VENDOR](#form-kh-vendor). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-vendors-pay"></a>

### Record a payment · `/accountant/khata/vendors/pay`

**Accountant → My Khata → Record a payment.** [/accountant/khata/vendors/pay](https://techbuilder.pooniya.com/accountant/khata/vendors/pay) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)

- **Input actions on this URL** → Record a payment [KH-VENDOR-PAY](#form-kh-vendor-pay). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-verify-expenses"></a>

### Expenses awaiting your tick · `/accountant/khata/verify/expenses`

**Accountant → My Khata → Expenses awaiting your tick.** [/accountant/khata/verify/expenses](https://techbuilder.pooniya.com/accountant/khata/verify/expenses) · B · 2 sections · 2 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Verification flag
- Verification queue filters

- **Visible controls and links** → Flag, Verify.
- **Input actions on this URL** → Verification flag [KH-FLAG](#form-kh-flag), Verification queue filters [KH-VERIFY-FILTER](#form-kh-verify-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-verify-salary"></a>

### Salary verification · `/accountant/khata/verify/salary`

**Accountant → My Khata → Salary verification.** [/accountant/khata/verify/salary](https://techbuilder.pooniya.com/accountant/khata/verify/salary) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Verification queue filters

- **Input actions on this URL** → Verification queue filters [KH-VERIFY-FILTER](#form-kh-verify-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-verify-transfers"></a>

### Cash transfers awaiting your tick · `/accountant/khata/verify/transfers`

**Accountant → My Khata → Cash transfers awaiting your tick.** [/accountant/khata/verify/transfers](https://techbuilder.pooniya.com/accountant/khata/verify/transfers) · B · 2 sections · 2 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Verification flag
- Verification queue filters

- **Visible controls and links** → Flag, Verify.
- **Input actions on this URL** → Verification flag [KH-FLAG](#form-kh-flag), Verification queue filters [KH-VERIFY-FILTER](#form-kh-verify-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-verify-vendor-payments"></a>

### Vendor payments awaiting your tick · `/accountant/khata/verify/vendor-payments`

**Accountant → My Khata → Vendor payments awaiting your tick.** [/accountant/khata/verify/vendor-payments](https://techbuilder.pooniya.com/accountant/khata/verify/vendor-payments) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Verification queue filters

- **Input actions on this URL** → Verification queue filters [KH-VERIFY-FILTER](#form-kh-verify-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-khata-vendors-vendorid-history"></a>

### Payment history · `/accountant/khata/vendors/[vendorId]/history`

**Accountant → My Khata → Payment history.** [/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history](https://techbuilder.pooniya.com/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history) · B · 3 sections · 0 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Fixture confirmed at `/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/history`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Ramdev kirana · Full history
- Vendors (Udhaar Khata)
- Full history

- **Visible controls and links** → 3 months, 6 months, 12 months, All, Everything, Bought on credit, We paid, Vendor gave us.
- **0 input forms on this page.**

<a id="page-accountant-khata-vendors-vendorid-pay"></a>

### Record a payment · `/accountant/khata/vendors/[vendorId]/pay`

**Accountant → My Khata → Record a payment.** [/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay](https://techbuilder.pooniya.com/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/khata/%5B%5B...section%5D%5D/page.tsx)

Fixture confirmed at `/accountant/khata/vendors/01a02fb1-5e58-74e1-9aa6-0cc42040fc87/pay`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Vendors (Udhaar Khata)

- **Visible controls and links** → We paid the vendor, Vendor gave us money, Save payment.
- **Input actions on this URL** → Record a payment [KH-VENDOR-PAY](#form-kh-vendor-pay). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-khata"></a>

### Khata · `/supervisor/khata`

**Supervisor → My Khata → Khata.** [/supervisor/khata](https://techbuilder.pooniya.com/supervisor/khata) · B · 3 sections · 0 forms. [Route source](../web/src/app/supervisor/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My khata
- New expense request
- Money I've taken

- **My khata** → Balance card. Supervisor sees the work-cash restriction notice.
- **New expense request** → Opens standalone form. [/supervisor/khata/form](#page-supervisor-khata-form). Form [KH-REQUEST](#form-kh-request).
- **My requests** → Expands history. Eligible pending row → Cancel. Same URL.
- **Money I've taken** → Displays the signed-in person’s salary/personal draws. Also on Profile. [/supervisor/khata/my-money](#page-supervisor-khata-my-money).
- **Routed destinations** → [New expense request](#page-supervisor-khata-form), [Money I've taken](#page-supervisor-khata-my-money).
- **Visible controls and links** → Refresh, Show amount, New expense request, Pending / rejected requests, Approved expenses, Money received, Money I've taken.
- **0 input forms on this page.**

<a id="page-supervisor-khata-form"></a>

### New expense request · `/supervisor/khata/form`

**Supervisor → My Khata → New expense request.** [/supervisor/khata/form](https://techbuilder.pooniya.com/supervisor/khata/form) · B · 1 sections · 1 forms. [Route source](../web/src/app/supervisor/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- New expense request

- **Visible controls and links** → Food, Supplies, Transport, Labour, Repair, Other, Cash, On credit at Vendor, Send request.
- **Input actions on this URL** → New expense request [KH-REQUEST](#form-kh-request). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-khata-my-money"></a>

### Money I've taken · `/supervisor/khata/my-money`

**Supervisor → My Khata → Money I've taken.** [/supervisor/khata/my-money](https://techbuilder.pooniya.com/supervisor/khata/my-money) · B · 0 sections · 0 forms. [Route source](../web/src/app/supervisor/khata/%5B%5B...section%5D%5D/page.tsx)

- Read-only content or empty-state presentation. **0 input forms.**

<a id="page-driver-khata"></a>

### Khata · `/driver/khata`

**Driver → My Khata → Khata.** [/driver/khata](https://techbuilder.pooniya.com/driver/khata) · B · 3 sections · 0 forms. [Route source](../web/src/app/driver/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My khata
- New expense request
- Money I've taken

- **My khata** → Balance card. Supervisor sees the work-cash restriction notice.
- **New expense request** → Opens standalone form. [/driver/khata/form](#page-driver-khata-form). Form [KH-REQUEST](#form-kh-request).
- **My requests** → Expands history. Eligible pending row → Cancel. Same URL.
- **Money I've taken** → Displays the signed-in person’s salary/personal draws. Also on Profile. [/driver/khata/my-money](#page-driver-khata-my-money).
- **Routed destinations** → [New expense request](#page-driver-khata-form), [Money I've taken](#page-driver-khata-my-money).
- **Visible controls and links** → Refresh, Show amount, New expense request, Pending / rejected requests, Approved expenses, Money received, Money I've taken.
- **0 input forms on this page.**

<a id="page-driver-khata-form"></a>

### New expense request · `/driver/khata/form`

**Driver → My Khata → New expense request.** [/driver/khata/form](https://techbuilder.pooniya.com/driver/khata/form) · B · 1 sections · 1 forms. [Route source](../web/src/app/driver/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- New expense request

- **Visible controls and links** → Food, Supplies, Transport, Labour, Repair, Other, Cash, On credit at Vendor, Send request.
- **Input actions on this URL** → New expense request [KH-REQUEST](#form-kh-request). An inline form retains this URL unless the action above names another destination.

<a id="page-driver-khata-my-money"></a>

### Money I've taken · `/driver/khata/my-money`

**Driver → My Khata → Money I've taken.** [/driver/khata/my-money](https://techbuilder.pooniya.com/driver/khata/my-money) · B · 0 sections · 0 forms. [Route source](../web/src/app/driver/khata/%5B%5B...section%5D%5D/page.tsx)

- Read-only content or empty-state presentation. **0 input forms.**

<a id="page-worker-khata"></a>

### Khata · `/worker/khata`

**Worker → My Khata → Khata.** [/worker/khata](https://techbuilder.pooniya.com/worker/khata) · B · 3 sections · 0 forms. [Route source](../web/src/app/worker/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My khata
- New expense request
- Money I've taken

- **My khata** → Balance card. Supervisor sees the work-cash restriction notice.
- **New expense request** → Opens standalone form. [/worker/khata/form](#page-worker-khata-form). Form [KH-REQUEST](#form-kh-request).
- **My requests** → Expands history. Eligible pending row → Cancel. Same URL.
- **Money I've taken** → Displays the signed-in person’s salary/personal draws. Also on Profile. [/worker/khata/my-money](#page-worker-khata-my-money).
- **Routed destinations** → [New expense request](#page-worker-khata-form), [Money I've taken](#page-worker-khata-my-money).
- **Visible controls and links** → Refresh, Show amount, New expense request, Pending / rejected requests, Approved expenses, Money received, Money I've taken.
- **0 input forms on this page.**

<a id="page-worker-khata-form"></a>

### New expense request · `/worker/khata/form`

**Worker → My Khata → New expense request.** [/worker/khata/form](https://techbuilder.pooniya.com/worker/khata/form) · B · 1 sections · 1 forms. [Route source](../web/src/app/worker/khata/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- New expense request

- **Visible controls and links** → Food, Supplies, Transport, Labour, Repair, Other, Cash, On credit at Vendor, Send request.
- **Input actions on this URL** → New expense request [KH-REQUEST](#form-kh-request). An inline form retains this URL unless the action above names another destination.

<a id="page-worker-khata-my-money"></a>

### Money I've taken · `/worker/khata/my-money`

**Worker → My Khata → Money I've taken.** [/worker/khata/my-money](https://techbuilder.pooniya.com/worker/khata/my-money) · B · 0 sections · 0 forms. [Route source](../web/src/app/worker/khata/%5B%5B...section%5D%5D/page.tsx)

- Read-only content or empty-state presentation. **0 input forms.**

## Notifications pages

<a id="page-owner-notifications"></a>

### Notifications · `/owner/notifications`

**Owner → Notifications → Notifications.** [/owner/notifications](https://techbuilder.pooniya.com/owner/notifications) · B · 2 sections · 1 forms. [Route source](../web/src/app/owner/notifications/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Notifications
- Today

- **All / Unread / Needs action** → Switches current notification list.
- **Notification row** → Marks read and opens role-specific destination if available.
- **Mark all as read** → Updates unread counts.
- **Visible controls and links** → Mark all as read, All, Unread (18), Needs action (20), Vehicle document due, Load more.
- **Input actions on this URL** → Notification filters [NOTIF-FILTER](#form-notif-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-notifications"></a>

### Notifications · `/site-manager/notifications`

**Site Manager → Notifications → Notifications.** [/site-manager/notifications](https://techbuilder.pooniya.com/site-manager/notifications) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/notifications/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Notifications

- **All / Unread / Needs action** → Switches current notification list.
- **Notification row** → Marks read and opens role-specific destination if available.
- **Mark all as read** → Updates unread counts.
- **Visible controls and links** → Mark all as read.
- **Input actions on this URL** → Notification filters [NOTIF-FILTER](#form-notif-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-notifications"></a>

### Notifications · `/accountant/notifications`

**Accountant → Notifications → Notifications.** [/accountant/notifications](https://techbuilder.pooniya.com/accountant/notifications) · B · 0 sections · 1 forms. [Route source](../web/src/app/accountant/notifications/page.tsx)

- **All / Unread / Needs action** → Switches current notification list.
- **Notification row** → Marks read and opens role-specific destination if available.
- **Mark all as read** → Updates unread counts.
- **Visible controls and links** → Mark all as read, All, Unread, Needs action (4), New request → [/accountant/khata/approvals](#page-accountant-khata-approvals).
- **Input actions on this URL** → Notification filters [NOTIF-FILTER](#form-notif-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-notifications"></a>

### Notifications · `/supervisor/notifications`

**Supervisor → Notifications → Notifications.** [/supervisor/notifications](https://techbuilder.pooniya.com/supervisor/notifications) · B · 1 sections · 1 forms. [Route source](../web/src/app/supervisor/notifications/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Notification filters

- **All / Unread / Needs action** → Switches current notification list.
- **Notification row** → Marks read and opens role-specific destination if available.
- **Mark all as read** → Updates unread counts.
- **Visible controls and links** → Mark all as read.
- **Input actions on this URL** → Notification filters [NOTIF-FILTER](#form-notif-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-driver-notifications"></a>

### Notifications · `/driver/notifications`

**Driver → Notifications → Notifications.** [/driver/notifications](https://techbuilder.pooniya.com/driver/notifications) · B · 1 sections · 1 forms. [Route source](../web/src/app/driver/notifications/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- 09 SEPT 2026

- **All / Unread / Needs action** → Switches current notification list.
- **Notification row** → Marks read and opens role-specific destination if available.
- **Mark all as read** → Updates unread counts.
- **Visible controls and links** → Mark all as read, All, Unread, Needs action, Fuel issued, Assignment changed → [/driver/vehicle](#page-driver-vehicle).
- **Input actions on this URL** → Notification filters [NOTIF-FILTER](#form-notif-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-worker-notifications"></a>

### Notifications · `/worker/notifications`

**Worker → Notifications → Notifications.** [/worker/notifications](https://techbuilder.pooniya.com/worker/notifications) · B · 1 sections · 1 forms. [Route source](../web/src/app/worker/notifications/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Notification filters

- **All / Unread / Needs action** → Switches current notification list.
- **Notification row** → Marks read and opens role-specific destination if available.
- **Mark all as read** → Updates unread counts.
- **Visible controls and links** → Mark all as read.
- **Input actions on this URL** → Notification filters [NOTIF-FILTER](#form-notif-filter). An inline form retains this URL unless the action above names another destination.

## People pages

<a id="page-owner-people"></a>

### People · `/owner/people`

**Owner → People → People.** [/owner/people](https://techbuilder.pooniya.com/owner/people) · B · 3 sections · 0 forms. [Route source](../web/src/app/owner/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add member
- Site team ID cards
- Logins

- **Routed destinations** → [Person details (person name)](#page-owner-people-id), [Add member](#page-owner-people-add-member), [Site team ID cards](#page-owner-people-labour-master), [Logins](#page-owner-people-logins).
- **Visible controls and links** → Logins, Add member, Site team ID cards.
- **0 input forms on this page.**

<a id="page-owner-people-id"></a>

### Person details (person name) · `/owner/people/[id]`

**Owner → People → Person details (person name).** [/owner/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb](https://techbuilder.pooniya.com/owner/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb) · B · 7 sections · 3 forms. [Route source](../web/src/app/owner/people/%5Bid%5D/page.tsx)

Fixture confirmed at `/owner/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Person and date range
- ID card where linked
- Pay
- My money
- Spend charts
- Money with
- Daily totals and entries

- **Visible controls and links** → Today, Yesterday, Day before, Last 7 days, Last 30 days, Reset password, Change pay.
- **Input actions on this URL** → Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-people-add-member"></a>

### Add member · `/owner/people/add-member`

**Owner → People → Add member.** [/owner/people/add-member](https://techbuilder.pooniya.com/owner/people/add-member) · B · 4 sections · 4 forms. [Route source](../web/src/app/owner/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add member
- Edit ID card
- Pay setup
- Person date range

- **Visible controls and links** → Additional settings.
- **Input actions on this URL** → Add member [PEOPLE-ADD](#form-people-add), Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-people-labour-master"></a>

### Site team ID cards · `/owner/people/labour-master`

**Owner → People → Site team ID cards.** [/owner/people/labour-master](https://techbuilder.pooniya.com/owner/people/labour-master) · B · 3 sections · 3 forms. [Route source](../web/src/app/owner/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Edit ID card
- Pay setup
- Person date range

- **Site team ID cards → Person row** → Opens person card in place. Edit opens prefilled controls.
- **Visible controls and links** → afaf, W1, DR1.
- **Input actions on this URL** → Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-people-logins"></a>

### Logins · `/owner/people/logins`

**Owner → People → Logins.** [/owner/people/logins](https://techbuilder.pooniya.com/owner/people/logins) · B · 5 sections · 5 forms. [Route source](../web/src/app/owner/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Edit login
- Edit ID card
- Pay setup
- Login site tabs
- Person date range

- **Login row → Edit** → Opens in-page edit. Save or Cancel.
- **Login row → Reset password** → Confirms reset, then shows temporary credentials.
- **Login row → Deactivate / Reactivate / Delete** → Availability depends on target permissions and status.
- **Visible controls and links** → All, demoSite1, Abraham Prebor → [/owner/people/[id]](#page-owner-people-id), Edit, Deactivate, Reset password, Delete, AC1 → [`/owner/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13`](https://techbuilder.pooniya.com/owner/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13), W1 → [`/owner/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3`](https://techbuilder.pooniya.com/owner/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3), DR1 → [`/owner/people/01a02daa-bf01-77da-b676-07441a031010`](https://techbuilder.pooniya.com/owner/people/01a02daa-bf01-77da-b676-07441a031010), sp1 → [`/owner/people/01a02da9-5e74-726e-a86f-dbda441edc61`](https://techbuilder.pooniya.com/owner/people/01a02da9-5e74-726e-a86f-dbda441edc61), sm1 → [`/owner/people/01a02da8-3aac-783e-9b08-1d37a594c28b`](https://techbuilder.pooniya.com/owner/people/01a02da8-3aac-783e-9b08-1d37a594c28b), mr. owner → [`/owner/people/01a02a5e-082d-72a5-949b-4d9b3eacd485`](https://techbuilder.pooniya.com/owner/people/01a02a5e-082d-72a5-949b-4d9b3eacd485).
- **Input actions on this URL** → Edit login [PEOPLE-LOGIN-EDIT](#form-people-login-edit), Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Login site tabs [PEOPLE-LOGIN-FILTER](#form-people-login-filter), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-people"></a>

### People · `/site-manager/people`

**Site Manager → People → People.** [/site-manager/people](https://techbuilder.pooniya.com/site-manager/people) · B · 5 sections · 0 forms. [Route source](../web/src/app/site-manager/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- New crew
- Add member
- Crews
- Site team ID cards
- Logins

- **Routed destinations** → [Person details (person name)](#page-site-manager-people-id), [New crew](#page-site-manager-people-add-crew), [Add member](#page-site-manager-people-add-member), [Crews](#page-site-manager-people-crews), [Site team ID cards](#page-site-manager-people-labour-master), [Logins](#page-site-manager-people-logins).
- **Visible controls and links** → Logins, Add member, Site team ID cards, Crews.
- **0 input forms on this page.**

<a id="page-site-manager-people-id"></a>

### Person details (person name) · `/site-manager/people/[id]`

**Site Manager → People → Person details (person name).** [/site-manager/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb](https://techbuilder.pooniya.com/site-manager/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb) · B · 7 sections · 3 forms. [Route source](../web/src/app/site-manager/people/%5Bid%5D/page.tsx)

Fixture confirmed at `/site-manager/people/01a137b4-2f25-7cd6-94ca-108e36b5abfb`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Person and date range
- ID card where linked
- Pay
- My money
- Spend charts
- Money with
- Daily totals and entries

- **Visible controls and links** → Today, Yesterday, Day before, Last 7 days, Last 30 days, Reset password, Change pay.
- **Input actions on this URL** → Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-people-add-crew"></a>

### New crew · `/site-manager/people/add-crew`

**Site Manager → People → New crew.** [/site-manager/people/add-crew](https://techbuilder.pooniya.com/site-manager/people/add-crew) · B · 1 sections · 4 forms. [Route source](../web/src/app/site-manager/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Members

- **Visible controls and links** → Create crew.
- **Input actions on this URL** → Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Add crew [PEOPLE-CREW](#form-people-crew), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-people-add-member"></a>

### Add member · `/site-manager/people/add-member`

**Site Manager → People → Add member.** [/site-manager/people/add-member](https://techbuilder.pooniya.com/site-manager/people/add-member) · B · 4 sections · 4 forms. [Route source](../web/src/app/site-manager/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add member
- Edit ID card
- Pay setup
- Person date range

- **Visible controls and links** → Additional settings.
- **Input actions on this URL** → Add member [PEOPLE-ADD](#form-people-add), Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-people-crews"></a>

### Crews · `/site-manager/people/crews`

**Site Manager → People → Crews.** [/site-manager/people/crews](https://techbuilder.pooniya.com/site-manager/people/crews) · B · 5 sections · 5 forms. [Route source](../web/src/app/site-manager/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Edit ID card
- Pay setup
- Edit crew details
- Edit crew members
- Person date range

- **Add crew** → Opens crew create page. [/site-manager/people/add-crew](#page-site-manager-people-add-crew). Forms [PEOPLE-ID-EDIT](#form-people-id-edit), [PEOPLE-PAY](#form-people-pay), [PEOPLE-CREW](#form-people-crew), [PEOPLE-DETAIL-FILTER](#form-people-detail-filter).
- **Crew row → Crew details** → Open same-URL detail. Edit crew or change members.
- **Visible controls and links** → New crew, test.
- **Input actions on this URL** → Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Edit crew details [PEOPLE-CREW-DETAIL](#form-people-crew-detail), Edit crew members [PEOPLE-CREW-MEMBERS](#form-people-crew-members), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-people-labour-master"></a>

### Site team ID cards · `/site-manager/people/labour-master`

**Site Manager → People → Site team ID cards.** [/site-manager/people/labour-master](https://techbuilder.pooniya.com/site-manager/people/labour-master) · B · 3 sections · 3 forms. [Route source](../web/src/app/site-manager/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Edit ID card
- Pay setup
- Person date range

- **Site team ID cards → Person row** → Opens person card in place. Edit opens prefilled controls.
- **Visible controls and links** → afaf, W1, DR1.
- **Input actions on this URL** → Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-people-logins"></a>

### Logins · `/site-manager/people/logins`

**Site Manager → People → Logins.** [/site-manager/people/logins](https://techbuilder.pooniya.com/site-manager/people/logins) · B · 4 sections · 4 forms. [Route source](../web/src/app/site-manager/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Edit login
- Edit ID card
- Pay setup
- Person date range

- **Login row → Edit** → Opens in-page edit. Save or Cancel.
- **Login row → Reset password** → Confirms reset, then shows temporary credentials.
- **Login row → Deactivate / Reactivate / Delete** → Availability depends on target permissions and status.
- **Visible controls and links** → Abraham Prebor → [/site-manager/people/[id]](#page-site-manager-people-id), Edit, Deactivate, Reset password, Delete, AC1 → [`/site-manager/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13`](https://techbuilder.pooniya.com/site-manager/people/01a02dac-06fe-7f6b-b071-8f1ad8b2de13), W1 → [`/site-manager/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3`](https://techbuilder.pooniya.com/site-manager/people/01a02dab-46dd-7c7c-9c51-b8b0a98079d3), DR1 → [`/site-manager/people/01a02daa-bf01-77da-b676-07441a031010`](https://techbuilder.pooniya.com/site-manager/people/01a02daa-bf01-77da-b676-07441a031010), sp1 → [`/site-manager/people/01a02da9-5e74-726e-a86f-dbda441edc61`](https://techbuilder.pooniya.com/site-manager/people/01a02da9-5e74-726e-a86f-dbda441edc61), sm1 → [`/site-manager/people/01a02da8-3aac-783e-9b08-1d37a594c28b`](https://techbuilder.pooniya.com/site-manager/people/01a02da8-3aac-783e-9b08-1d37a594c28b).
- **Input actions on this URL** → Edit login [PEOPLE-LOGIN-EDIT](#form-people-login-edit), Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit), Pay setup [PEOPLE-PAY](#form-people-pay), Person date range [PEOPLE-DETAIL-FILTER](#form-people-detail-filter). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-people"></a>

### People · `/supervisor/people`

**Supervisor → People → People.** [/supervisor/people](https://techbuilder.pooniya.com/supervisor/people) · B · 3 sections · 0 forms. [Route source](../web/src/app/supervisor/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add member
- Site team ID cards
- Logins

- **Routed destinations** → [Add member](#page-supervisor-people-add-member), [Site team ID cards](#page-supervisor-people-labour-master), [Logins](#page-supervisor-people-logins).
- **Visible controls and links** → Logins, Add member, Site team ID cards.
- **0 input forms on this page.**

<a id="page-supervisor-people-add-member"></a>

### Add member · `/supervisor/people/add-member`

**Supervisor → People → Add member.** [/supervisor/people/add-member](https://techbuilder.pooniya.com/supervisor/people/add-member) · B · 2 sections · 2 forms. [Route source](../web/src/app/supervisor/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Add member
- Edit ID card

- **Input actions on this URL** → Add member [PEOPLE-ADD](#form-people-add), Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-people-labour-master"></a>

### Site team ID cards · `/supervisor/people/labour-master`

**Supervisor → People → Site team ID cards.** [/supervisor/people/labour-master](https://techbuilder.pooniya.com/supervisor/people/labour-master) · B · 1 sections · 1 forms. [Route source](../web/src/app/supervisor/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Edit ID card

- **Site team ID cards → Person row** → Opens person card in place. Edit opens prefilled controls.
- **Visible controls and links** → W1, DR1.
- **Input actions on this URL** → Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-people-logins"></a>

### Logins · `/supervisor/people/logins`

**Supervisor → People → Logins.** [/supervisor/people/logins](https://techbuilder.pooniya.com/supervisor/people/logins) · B · 1 sections · 2 forms. [Route source](../web/src/app/supervisor/people/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Logins

- **Login row → Edit** → Opens in-page edit. Save or Cancel.
- **Login row → Reset password** → Confirms reset, then shows temporary credentials.
- **Login row → Deactivate / Reactivate / Delete** → Availability depends on target permissions and status.
- **Input actions on this URL** → Edit login [PEOPLE-LOGIN-EDIT](#form-people-login-edit), Edit ID card [PEOPLE-ID-EDIT](#form-people-id-edit). An inline form retains this URL unless the action above names another destination.

## Profile pages

<a id="page-owner-profile"></a>

### Profile · `/owner/profile`

**Owner → Profile → Profile.** [/owner/profile](https://techbuilder.pooniya.com/owner/profile) · B · 2 sections · 1 forms. [Route source](../web/src/app/owner/profile/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My details
- Money I've taken

- **My details** → Identity and role/site details.
- **Guardian / emergency contact** → Once-only entry for eligible linked person, otherwise read-only.
- **Money I've taken → Refresh** → Reloads linked salary/personal entries.
- **Visible controls and links** → Refresh.
- **Input actions on this URL** → Guardian / emergency contact [PROFILE-GUARDIAN](#form-profile-guardian). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-profile"></a>

### Profile · `/site-manager/profile`

**Site Manager → Profile → Profile.** [/site-manager/profile](https://techbuilder.pooniya.com/site-manager/profile) · B · 2 sections · 1 forms. [Route source](../web/src/app/site-manager/profile/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My details
- Money I've taken

- **My details** → Identity and role/site details.
- **Guardian / emergency contact** → Once-only entry for eligible linked person, otherwise read-only.
- **Money I've taken → Refresh** → Reloads linked salary/personal entries.
- **Visible controls and links** → Refresh.
- **Input actions on this URL** → Guardian / emergency contact [PROFILE-GUARDIAN](#form-profile-guardian). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-profile"></a>

### Profile · `/accountant/profile`

**Accountant → Profile → Profile.** [/accountant/profile](https://techbuilder.pooniya.com/accountant/profile) · B · 2 sections · 1 forms. [Route source](../web/src/app/accountant/profile/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My details
- Money I've taken

- **My details** → Identity and role/site details.
- **Guardian / emergency contact** → Once-only entry for eligible linked person, otherwise read-only.
- **Money I've taken → Refresh** → Reloads linked salary/personal entries.
- **Visible controls and links** → Refresh.
- **Input actions on this URL** → Guardian / emergency contact [PROFILE-GUARDIAN](#form-profile-guardian). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-profile"></a>

### Profile · `/supervisor/profile`

**Supervisor → Profile → Profile.** [/supervisor/profile](https://techbuilder.pooniya.com/supervisor/profile) · B · 2 sections · 1 forms. [Route source](../web/src/app/supervisor/profile/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My details
- Money I've taken

- **My details** → Identity and role/site details.
- **Guardian / emergency contact** → Once-only entry for eligible linked person, otherwise read-only.
- **Money I've taken → Refresh** → Reloads linked salary/personal entries.
- **Visible controls and links** → Refresh.
- **Input actions on this URL** → Guardian / emergency contact [PROFILE-GUARDIAN](#form-profile-guardian). An inline form retains this URL unless the action above names another destination.

<a id="page-driver-profile"></a>

### Profile · `/driver/profile`

**Driver → Profile → Profile.** [/driver/profile](https://techbuilder.pooniya.com/driver/profile) · B · 3 sections · 1 forms. [Route source](../web/src/app/driver/profile/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My details
- Guardian / emergency contact
- Money I've taken

- **My details** → Identity and role/site details.
- **Guardian / emergency contact** → Once-only entry for eligible linked person, otherwise read-only.
- **Money I've taken → Refresh** → Reloads linked salary/personal entries.
- **Visible controls and links** → Save, Refresh.
- **Input actions on this URL** → Guardian / emergency contact [PROFILE-GUARDIAN](#form-profile-guardian). An inline form retains this URL unless the action above names another destination.

<a id="page-worker-profile"></a>

### Profile · `/worker/profile`

**Worker → Profile → Profile.** [/worker/profile](https://techbuilder.pooniya.com/worker/profile) · B · 3 sections · 1 forms. [Route source](../web/src/app/worker/profile/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My details
- Guardian / emergency contact
- Money I've taken

- **My details** → Identity and role/site details.
- **Guardian / emergency contact** → Once-only entry for eligible linked person, otherwise read-only.
- **Money I've taken → Refresh** → Reloads linked salary/personal entries.
- **Visible controls and links** → Refresh.
- **Input actions on this URL** → Guardian / emergency contact [PROFILE-GUARDIAN](#form-profile-guardian). An inline form retains this URL unless the action above names another destination.

## Progress pages

<a id="page-owner-progress"></a>

### Progress · `/owner/progress`

**Owner → Progress → Progress.** [/owner/progress](https://techbuilder.pooniya.com/owner/progress) · B · 4 sections · 1 forms. [Route source](../web/src/app/owner/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site
- Today's report
- Site progress report
- Material entry

- **Today's report** → Status, author/time if filed, and configured site.
- **Site progress report** → Opens report entry and today/yesterday/last seven days sections. [/owner/progress/report](#page-owner-progress-report). Form [PROG-REPORT](#form-prog-report).
- **Material entry** → Opens entry and recent records. [/owner/progress/material](#page-owner-progress-material). Forms [PROG-SITE](#form-prog-site), [MAT-LOG](#form-mat-log), [MAT-HISTORY](#form-mat-history).
- **Routed destinations** → [Site progress report](#page-owner-progress-report), [Material entry](#page-owner-progress-material).
- **Visible controls and links** → Site progress report, Material entry.
- **Input actions on this URL** → Progress site selector [PROG-SITE](#form-prog-site). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-progress-material"></a>

### Material entry · `/owner/progress/material`

**Owner → Progress → Material entry.** [/owner/progress/material](https://techbuilder.pooniya.com/owner/progress/material) · B · 1 sections · 3 forms. [Route source](../web/src/app/owner/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site

- **Visible controls and links** → Recent entries.
- **Input actions on this URL** → Progress site selector [PROG-SITE](#form-prog-site), Log material [MAT-LOG](#form-mat-log), Material history filters [MAT-HISTORY](#form-mat-history). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-progress-report"></a>

### Site progress report · `/owner/progress/report`

**Owner → Progress → Site progress report.** [/owner/progress/report](https://techbuilder.pooniya.com/owner/progress/report) · B · 4 sections · 1 forms. [Route source](../web/src/app/owner/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site
- Today’s reports
- Yesterday's report
- Last 7 days

- **Visible controls and links** → Save report.
- **Input actions on this URL** → Site progress report [PROG-REPORT](#form-prog-report). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-progress"></a>

### Progress · `/site-manager/progress`

**Site Manager → Progress → Progress.** [/site-manager/progress](https://techbuilder.pooniya.com/site-manager/progress) · B · 4 sections · 0 forms. [Route source](../web/src/app/site-manager/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Today's report
- Site progress report
- Material entry
- Report damage

- **Today's report** → Status, author/time if filed, and configured site.
- **Site progress report** → Opens report entry and today/yesterday/last seven days sections. [/site-manager/progress/report](#page-site-manager-progress-report). Form [PROG-REPORT](#form-prog-report).
- **Material entry** → Opens entry and recent records. [/site-manager/progress/material](#page-site-manager-progress-material). Forms [MAT-LOG](#form-mat-log), [MAT-HISTORY](#form-mat-history).
- **Report damage** → Opens damage form for Site Manager and Supervisor. [/site-manager/progress/damage](#page-site-manager-progress-damage). Forms [FLEET-DAMAGE](#form-fleet-damage), [FLEET-CLOSE](#form-fleet-close).
- **Routed destinations** → [Site progress report](#page-site-manager-progress-report), [Material entry](#page-site-manager-progress-material), [Report damage](#page-site-manager-progress-damage).
- **Visible controls and links** → Site progress report, Material entry, Damage Report.
- **0 input forms on this page.**

<a id="page-site-manager-progress-damage"></a>

### Report damage · `/site-manager/progress/damage`

**Site Manager → Progress → Report damage.** [/site-manager/progress/damage](https://techbuilder.pooniya.com/site-manager/progress/damage) · B · 3 sections · 2 forms. [Route source](../web/src/app/site-manager/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Damage Report
- Report damage
- Damage history

- **Visible controls and links** → Submit.
- **Input actions on this URL** → Report damage [FLEET-DAMAGE](#form-fleet-damage), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-progress-material"></a>

### Material entry · `/site-manager/progress/material`

**Site Manager → Progress → Material entry.** [/site-manager/progress/material](https://techbuilder.pooniya.com/site-manager/progress/material) · B · 2 sections · 2 forms. [Route source](../web/src/app/site-manager/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Log material
- Material history filters

- **Visible controls and links** → Recent entries.
- **Input actions on this URL** → Log material [MAT-LOG](#form-mat-log), Material history filters [MAT-HISTORY](#form-mat-history). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-progress-report"></a>

### Site progress report · `/site-manager/progress/report`

**Site Manager → Progress → Site progress report.** [/site-manager/progress/report](https://techbuilder.pooniya.com/site-manager/progress/report) · B · 3 sections · 1 forms. [Route source](../web/src/app/site-manager/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Today’s reports
- Yesterday's report
- Last 7 days

- **Visible controls and links** → Save report.
- **Input actions on this URL** → Site progress report [PROG-REPORT](#form-prog-report). An inline form retains this URL unless the action above names another destination.

<a id="page-accountant-progress"></a>

### My work · `/accountant/progress`

**Accountant → Progress → My work.** [/accountant/progress](https://techbuilder.pooniya.com/accountant/progress) · B · 1 sections · 1 forms. [Route source](../web/src/app/accountant/progress/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Money activity filters

- **Pending** → Opens linked request or verification destination via Open.
- **Done / Flagged** → Changes date window or opens source record.
- **Input actions on this URL** → Money activity filters [PROG-ACTIVITY](#form-prog-activity). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-progress"></a>

### Progress · `/supervisor/progress`

**Supervisor → Progress → Progress.** [/supervisor/progress](https://techbuilder.pooniya.com/supervisor/progress) · B · 4 sections · 0 forms. [Route source](../web/src/app/supervisor/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Today's report
- Report damage
- Material entry
- Site progress report

- **Today's report** → Status, author/time if filed, and configured site.
- **Site progress report** → Opens report entry and today/yesterday/last seven days sections. [/supervisor/progress/report](#page-supervisor-progress-report). Form [PROG-REPORT](#form-prog-report).
- **Material entry** → Opens entry and recent records. [/supervisor/progress/material](#page-supervisor-progress-material). Forms [MAT-LOG](#form-mat-log), [MAT-HISTORY](#form-mat-history).
- **Report damage** → Opens damage form for Site Manager and Supervisor. [/supervisor/progress/damage](#page-supervisor-progress-damage). Forms [FLEET-DAMAGE](#form-fleet-damage), [FLEET-CLOSE](#form-fleet-close).
- **Routed destinations** → [Report damage](#page-supervisor-progress-damage), [Material entry](#page-supervisor-progress-material), [Site progress report](#page-supervisor-progress-report).
- **Visible controls and links** → Site progress report, Material entry, Damage Report.
- **0 input forms on this page.**

<a id="page-supervisor-progress-damage"></a>

### Report damage · `/supervisor/progress/damage`

**Supervisor → Progress → Report damage.** [/supervisor/progress/damage](https://techbuilder.pooniya.com/supervisor/progress/damage) · B · 3 sections · 2 forms. [Route source](../web/src/app/supervisor/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Damage Report
- Report damage
- Damage history

- **Visible controls and links** → Submit.
- **Input actions on this URL** → Report damage [FLEET-DAMAGE](#form-fleet-damage), Close issue [FLEET-CLOSE](#form-fleet-close). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-progress-material"></a>

### Material entry · `/supervisor/progress/material`

**Supervisor → Progress → Material entry.** [/supervisor/progress/material](https://techbuilder.pooniya.com/supervisor/progress/material) · B · 2 sections · 2 forms. [Route source](../web/src/app/supervisor/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Log material
- Material history filters

- **Visible controls and links** → Recent entries.
- **Input actions on this URL** → Log material [MAT-LOG](#form-mat-log), Material history filters [MAT-HISTORY](#form-mat-history). An inline form retains this URL unless the action above names another destination.

<a id="page-supervisor-progress-report"></a>

### Site progress report · `/supervisor/progress/report`

**Supervisor → Progress → Site progress report.** [/supervisor/progress/report](https://techbuilder.pooniya.com/supervisor/progress/report) · B · 3 sections · 1 forms. [Route source](../web/src/app/supervisor/progress/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Today’s reports
- Yesterday's report
- Last 7 days

- **Visible controls and links** → Save report.
- **Input actions on this URL** → Site progress report [PROG-REPORT](#form-prog-report). An inline form retains this URL unless the action above names another destination.

<a id="page-driver-progress"></a>

### Progress · `/driver/progress`

**Driver → Progress → Progress.** [/driver/progress](https://techbuilder.pooniya.com/driver/progress) · B · 3 sections · 2 forms. [Route source](../web/src/app/driver/progress/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- My vehicle
- Start of day
- End of day

- **My vehicle** → Shows assigned vehicle and prior day status.
- **Start of day** → Morning form or saved start card.
- **End of day** → Available after start; evening form or saved result.
- **Visible controls and links** → Save start reading.
- **Input actions on this URL** → Start of day [PROG-START](#form-prog-start), End of day [PROG-END](#form-prog-end). An inline form retains this URL unless the action above names another destination.

## Settings pages

<a id="page-owner-settings"></a>

### Settings · `/owner/settings`

**Owner → Settings → Settings.** [/owner/settings](https://techbuilder.pooniya.com/owner/settings) · B · 4 sections · 3 forms. [Route source](../web/src/app/owner/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Company
- Expense defaults
- Day cutoff
- Create a new site

- **Create a new site** → Opens New site and existing Sites section. [/owner/settings/create-site](#page-owner-settings-create-site). Form [SITE-CREATE](#form-site-create).
- **Company → Edit** → Opens company name inline.
- **Expense defaults → Save** → Persists org-level defaults.
- **Day cutoff → Save** → Persists cutoff time.
- **Routed destinations** → [Create a new site](#page-owner-settings-create-site).
- **Visible controls and links** → Create a new site, Edit, Save.
- **Input actions on this URL** → Company name [SET-BRAND](#form-set-brand), Day cutoff [SET-CUTOFF](#form-set-cutoff), Expense defaults [SET-ORG-EXPENSE](#form-set-org-expense). An inline form retains this URL unless the action above names another destination.

<a id="page-owner-settings-create-site"></a>

### Create a new site · `/owner/settings/create-site`

**Owner → Settings → Create a new site.** [/owner/settings/create-site](https://techbuilder.pooniya.com/owner/settings/create-site) · B · 2 sections · 1 forms. [Route source](../web/src/app/owner/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- New site
- Sites

- **Visible controls and links** → Create site.
- **Input actions on this URL** → Create site [SITE-CREATE](#form-site-create). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings"></a>

### Settings · `/site-manager/settings`

**Site Manager → Settings → Settings.** [/site-manager/settings](https://techbuilder.pooniya.com/site-manager/settings) · B · 5 sections · 0 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Expense categories
- Emergency contacts
- Request-form fields
- Form configuration
- Limits

- **Routed destinations** → [Expense categories](#page-site-manager-settings-categories), [Emergency contacts](#page-site-manager-settings-contacts), [Request-form fields](#page-site-manager-settings-fields), [Form configuration](#page-site-manager-settings-forms), [Limits](#page-site-manager-settings-limits).
- **Visible controls and links** → Limits, Expense categories, Request-form fields, Form configuration, Emergency contacts.
- **0 input forms on this page.**

<a id="page-site-manager-settings-categories"></a>

### Expense categories · `/site-manager/settings/categories`

**Site Manager → Settings → Expense categories.** [/site-manager/settings/categories](https://techbuilder.pooniya.com/site-manager/settings/categories) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Subcategories

- **Visible controls and links** → On, Add subcategory, Save settings.
- **Input actions on this URL** → Expense categories [SET-CATEGORIES](#form-set-categories). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-contacts"></a>

### Emergency contacts · `/site-manager/settings/contacts`

**Site Manager → Settings → Emergency contacts.** [/site-manager/settings/contacts](https://techbuilder.pooniya.com/site-manager/settings/contacts) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Site contacts

- **Visible controls and links** → Add contact, Save contacts.
- **Input actions on this URL** → Site contacts [SET-CONTACT](#form-set-contact). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-fields"></a>

### Request-form fields · `/site-manager/settings/fields`

**Site Manager → Settings → Request-form fields.** [/site-manager/settings/fields](https://techbuilder.pooniya.com/site-manager/settings/fields) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Request-form fields

- **Visible controls and links** → Shown, Save settings.
- **Input actions on this URL** → Request-form fields [SET-FIELDS](#form-set-fields). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-forms"></a>

### Form configuration · `/site-manager/settings/forms`

**Site Manager → Settings → Form configuration.** [/site-manager/settings/forms](https://techbuilder.pooniya.com/site-manager/settings/forms) · B · 1 sections · 0 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Configure forms

- **Routed destinations** → [Expense (direct entry)](#page-site-manager-settings-forms-expense), [Expense request (worker/driver)](#page-site-manager-settings-forms-expenserequest), [Fuel](#page-site-manager-settings-forms-fuel), [Vehicle damage](#page-site-manager-settings-forms-damage), [Progress](#page-site-manager-settings-forms-progress), [Material entry](#page-site-manager-settings-forms-materialentry), [Complaint](#page-site-manager-settings-forms-complaint), [Vehicle switch](#page-site-manager-settings-forms-vehicleswitch).
- **Visible controls and links** → Expense (direct entry), Expense request (worker/driver), Fuel, Vehicle damage, Progress, Material entry, Complaint, Vehicle switch.
- **0 input forms on this page.**

<a id="page-site-manager-settings-limits"></a>

### Limits · `/site-manager/settings/limits`

**Site Manager → Settings → Limits.** [/site-manager/settings/limits](https://techbuilder.pooniya.com/site-manager/settings/limits) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Expense limits

- **Visible controls and links** → Save settings.
- **Input actions on this URL** → Expense limits [SET-LIMITS](#form-set-limits). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-forms-complaint"></a>

### Complaint · `/site-manager/settings/forms/complaint`

**Site Manager → Settings → Complaint.** [/site-manager/settings/forms/complaint](https://techbuilder.pooniya.com/site-manager/settings/forms/complaint) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Form configuration

- **Visible controls and links** → Shown, Optional, Save settings.
- **Input actions on this URL** → Form configuration [SET-FORM-CONFIG](#form-set-form-config). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-forms-damage"></a>

### Vehicle damage · `/site-manager/settings/forms/damage`

**Site Manager → Settings → Vehicle damage.** [/site-manager/settings/forms/damage](https://techbuilder.pooniya.com/site-manager/settings/forms/damage) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Form configuration

- **Visible controls and links** → Shown, Optional, Save settings.
- **Input actions on this URL** → Form configuration [SET-FORM-CONFIG](#form-set-form-config). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-forms-expense"></a>

### Expense (direct entry) · `/site-manager/settings/forms/expense`

**Site Manager → Settings → Expense (direct entry).** [/site-manager/settings/forms/expense](https://techbuilder.pooniya.com/site-manager/settings/forms/expense) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Form configuration

- **Visible controls and links** → Shown, Optional, Save settings.
- **Input actions on this URL** → Form configuration [SET-FORM-CONFIG](#form-set-form-config). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-forms-expenserequest"></a>

### Expense request (worker/driver) · `/site-manager/settings/forms/expenseRequest`

**Site Manager → Settings → Expense request (worker/driver).** [/site-manager/settings/forms/expenseRequest](https://techbuilder.pooniya.com/site-manager/settings/forms/expenseRequest) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Form configuration

- **Visible controls and links** → Shown, Optional, Save settings.
- **Input actions on this URL** → Form configuration [SET-FORM-CONFIG](#form-set-form-config). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-forms-fuel"></a>

### Fuel · `/site-manager/settings/forms/fuel`

**Site Manager → Settings → Fuel.** [/site-manager/settings/forms/fuel](https://techbuilder.pooniya.com/site-manager/settings/forms/fuel) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Form configuration

- **Visible controls and links** → Shown, Optional, Save settings.
- **Input actions on this URL** → Form configuration [SET-FORM-CONFIG](#form-set-form-config). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-forms-materialentry"></a>

### Material entry · `/site-manager/settings/forms/materialEntry`

**Site Manager → Settings → Material entry.** [/site-manager/settings/forms/materialEntry](https://techbuilder.pooniya.com/site-manager/settings/forms/materialEntry) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Form configuration

- **Visible controls and links** → Shown, Optional, Save settings.
- **Input actions on this URL** → Form configuration [SET-FORM-CONFIG](#form-set-form-config). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-forms-progress"></a>

### Progress · `/site-manager/settings/forms/progress`

**Site Manager → Settings → Progress.** [/site-manager/settings/forms/progress](https://techbuilder.pooniya.com/site-manager/settings/forms/progress) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Form configuration

- **Visible controls and links** → Shown, Optional, Save settings.
- **Input actions on this URL** → Form configuration [SET-FORM-CONFIG](#form-set-form-config). An inline form retains this URL unless the action above names another destination.

<a id="page-site-manager-settings-forms-vehicleswitch"></a>

### Vehicle switch · `/site-manager/settings/forms/vehicleSwitch`

**Site Manager → Settings → Vehicle switch.** [/site-manager/settings/forms/vehicleSwitch](https://techbuilder.pooniya.com/site-manager/settings/forms/vehicleSwitch) · B · 1 sections · 1 forms. [Route source](../web/src/app/site-manager/settings/%5B%5B...section%5D%5D/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Form configuration

- **Visible controls and links** → Shown, Optional, Save settings.
- **Input actions on this URL** → Form configuration [SET-FORM-CONFIG](#form-set-form-config). An inline form retains this URL unless the action above names another destination.

## Sites pages

<a id="page-owner-sites"></a>

### Sites · `/owner/sites`

**Owner → Sites → Sites.** [/owner/sites](https://techbuilder.pooniya.com/owner/sites) · B · 1 sections · 0 forms. [Route source](../web/src/app/owner/sites/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Sites list

- **Routed destinations** → [Site details (site name and code)](#page-owner-sites-id).
- **Visible controls and links** → demoSite1 → [/owner/sites/[id]](#page-owner-sites-id).
- **0 input forms on this page.**

<a id="page-owner-sites-id"></a>

### Site details (site name and code) · `/owner/sites/[id]`

**Owner → Sites → Site details (site name and code).** [/owner/sites/01a02a62-0b29-73bb-b670-5c32e13089be](https://techbuilder.pooniya.com/owner/sites/01a02a62-0b29-73bb-b670-5c32e13089be) · B · 6 sections · 2 forms. [Route source](../web/src/app/owner/sites/%5Bid%5D/page.tsx)

Fixture confirmed at `/owner/sites/01a02a62-0b29-73bb-b670-5c32e13089be`. The identifier is data-dependent.

Sections or tabs in order of the observed page and its routed entries

- Site summary
- Site actions
- 7 days / 30 days
- Expenses
- Progress
- Fuel

- **Site card → Edit** → Opens prefilled edit form in place. Cancel returns to details.
- **Site actions → Delete** → Confirmation before deletion, subject to dependencies.
- **Record list → row** → Shows entry details where the record supports drill-in.
- **Visible controls and links** → Edit site, Delete site, 7 days, 30 days, Expenses, Progress, Fuel.
- **Input actions on this URL** → Edit site [SITE-EDIT](#form-site-edit), Site record filters [SITE-RECORD-FILTER](#form-site-record-filter). An inline form retains this URL unless the action above names another destination.

## Approvals pages

<a id="page-supervisor-approvals"></a>

### Approvals · `/supervisor/approvals`

**Supervisor → Approvals → Approvals.** [/supervisor/approvals](https://techbuilder.pooniya.com/supervisor/approvals) · B · 2 sections · 2 forms. [Route source](../web/src/app/supervisor/approvals/page.tsx)

Sections or tabs in order of the observed page and its routed entries

- Approvals filters
- Vehicle change decision

- **Visible controls and links** → Pending, Approved, Rejected, All, Expense request.
- **Input actions on this URL** → Approvals filters [APPROVAL-FILTER](#form-approval-filter), Vehicle change decision [FLEET-DECIDE](#form-fleet-decide). An inline form retains this URL unless the action above names another destination.

## Redirects and same-URL navigation

| Legacy URL                                                                          | Destination                                       |
| ----------------------------------------------------------------------------------- | ------------------------------------------------- |
| [`/accountant/approvals`](https://techbuilder.pooniya.com/accountant/approvals)     | [/accountant/khata](#page-accountant-khata)       |
| [`/accountant/ledger`](https://techbuilder.pooniya.com/accountant/ledger)           | [/accountant/khata](#page-accountant-khata)       |
| [`/accountant/more`](https://techbuilder.pooniya.com/accountant/more)               | [/accountant](#page-accountant)                   |
| [`/driver/expense`](https://techbuilder.pooniya.com/driver/expense)                 | [/driver/khata](#page-driver-khata)               |
| [`/driver/meter`](https://techbuilder.pooniya.com/driver/meter)                     | [/driver/progress](#page-driver-progress)         |
| [`/driver/more`](https://techbuilder.pooniya.com/driver/more)                       | [/driver](#page-driver)                           |
| [`/owner/approvals`](https://techbuilder.pooniya.com/owner/approvals)               | [/owner/khata](#page-owner-khata)                 |
| [`/owner/expense`](https://techbuilder.pooniya.com/owner/expense)                   | [/owner/khata](#page-owner-khata)                 |
| [`/owner/ledger`](https://techbuilder.pooniya.com/owner/ledger)                     | [/owner/khata](#page-owner-khata)                 |
| [`/owner/more`](https://techbuilder.pooniya.com/owner/more)                         | [/owner](#page-owner)                             |
| [`/owner/vendors`](https://techbuilder.pooniya.com/owner/vendors)                   | [/owner/khata](#page-owner-khata)                 |
| [`/site-manager/approvals`](https://techbuilder.pooniya.com/site-manager/approvals) | [/site-manager/khata](#page-site-manager-khata)   |
| [`/site-manager/ledger`](https://techbuilder.pooniya.com/site-manager/ledger)       | [/site-manager/khata](#page-site-manager-khata)   |
| [`/site-manager/more`](https://techbuilder.pooniya.com/site-manager/more)           | [/site-manager](#page-site-manager)               |
| [`/site-manager/requests`](https://techbuilder.pooniya.com/site-manager/requests)   | [/site-manager/fleet](#page-site-manager-fleet)   |
| [`/supervisor/expense`](https://techbuilder.pooniya.com/supervisor/expense)         | [/supervisor/khata](#page-supervisor-khata)       |
| [`/supervisor/materials`](https://techbuilder.pooniya.com/supervisor/materials)     | [/supervisor/progress](#page-supervisor-progress) |
| [`/supervisor/more`](https://techbuilder.pooniya.com/supervisor/more)               | [/supervisor](#page-supervisor)                   |
| [`/supervisor/vehicle`](https://techbuilder.pooniya.com/supervisor/vehicle)         | [/supervisor/fleet](#page-supervisor-fleet)       |
| [`/worker/expense`](https://techbuilder.pooniya.com/worker/expense)                 | [/worker/khata](#page-worker-khata)               |
| [`/worker/more`](https://techbuilder.pooniya.com/worker/more)                       | [/worker](#page-worker)                           |

The site’s role shell can return to the originating hub using Back and breadcrumb buttons. URL-routed subpages keep their location on refresh. Expanding an inline section, entering edit mode or opening a record detail held in component state retains the existing URL. The following exceptions are important for Android routing.

- `/driver/vehicle#request-vehicle` is the in-page request jump reached by **Needs approval**. It keeps the vehicle screen and sets the target.
- `/onboarding?next=%2Fowner` is one verified example of the post-login return path. The role home or password-change flow can be carried through. The onboarding component restricts allowed destinations.
- The verification desk accepts legacy hash shortcuts such as `/accountant/khata/verify#expenses` and opens the matching queue.
- `/site-manager/complaints` uses same-URL **Inbox** and **My complaints** tabs. Assigned and raised complaint detail uses local state. A catch-all suffix on that route does not define a separate Raise page.
- `/owner/khata/expense/form` and `/site-manager/khata/expense/form` are direct URLs. A tapped expense record stays on the parent list address. Vendor detail, payment and history are distinct routed states with `[vendorId]`.
- `/owner/people/[id]` and `/site-manager/people/[id]` are separate from the in-page Site team ID card. A Khata **Who holds what** row links to the role’s People detail when the row supplies a link.
- The unknown-segment fallback is a property of the hub parser. A 200 response alone can show the hub instead of an independent child page.

[Subpage routing](../web/src/lib/sub-page-routes.ts) · [Routed hooks](../web/src/components/ui/sub-page.tsx) · [Onboarding](../web/src/app/onboarding/page.tsx)

## Field and validation reference

**Dates.** Business today uses Asia/Kolkata. Date dropdowns submit `YYYY-MM-DD`. Today and Yesterday include calendar labels and older dates display day/month/year. When a form uses the shared role window the picker shows 7 previous days for Owner/Site Manager, 1 for Supervisor, and 2 for Driver. Cash transfer, expense request, driver meter, self-report fuel, vendor payment, start/end site and expiry forms have form-specific rules. The backend checks future dates and applicable windows independently of the UI.

**Money.** Fields with step 0.01 collect rupees and convert to integer paise. Required amounts must be positive where the controller requires them. Empty notes normally omit the property; a display value such as a ledger total or stock available is calculated/read-only.

**Photos.** Shared photo actions use `image/*`; multi-photo groups expose camera and file selection, preview and remove, with their per-form maximum. Photos are nullable or omitted from the DTO when absent. Company photo policy and site form configuration control some groups. Many entry flows save a valid record even if an optional photo upload fails and then display an upload warning. The backend permits JPEG, JPG, PNG, WebP, HEIC and PDF content types. The browser image picker uses image types. The default local upload size ceiling is 8 MiB. A visible bill-photo label indicates a file picker, independent from the optional API bill number.

**Technical context.** The server derives actor, organisation, scope and audit timestamps from session. Client-created IDs, flags, role/key values and linked record IDs are hidden data unless a field table names an editable control. Tenant authorization, entity scope, outstanding balance/stock and first-login rules are rechecked server-side.

[Date dropdown](../web/src/components/entry/date-select.tsx) · [Native date control](../web/src/components/entry/date-field.tsx) · [Role windows](../web/src/lib/business-date.ts) · [Backend date checks](../backend/src/common/backdate.util.ts) · [Photo groups](../web/src/components/entry/photo-multi-field.tsx) · [Media backend](../backend/src/media/media.service.ts) · [DTOs](../shared/src/dto.ts) · [Enums](../shared/src/enums.ts)

<a id="form-auth-sign-in"></a>

### AUTH-SIGN-IN · Login

**Access** Public · **Data entry / preference** · **Submit** Login. Role home via password change or onboarding when needed. Public demo buttons fill the same form.

**Entry pages** [/login](#page-login).

**Source** [login-form.tsx](../web/src/app/login/login-form.tsx), [auth.controller.ts](../backend/src/auth/auth.controller.ts), [auth.service.ts](../backend/src/auth/auth.service.ts).

3 required. Public entry from header Log in, an auth redirect, or demo quick fill.

| Label           | Control   | Requirement | Initial value or placeholder | Options, conditions and validation                                                                                                                                  |
| --------------- | --------- | ----------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organisation ID | Text      | Required    | Blank or demo quick fill     | Trimmed/lowercased company identifier. Help explains that the ID was issued when the company account was created. Preview below mobile displays the composed login. |
| Mobile number   | Telephone | Required    | Blank or demo quick fill     | 10 digits; input strips non-digits and limits to 10; composed with company ID.                                                                                      |
| Password        | Password  | Required    | Blank or demo quick fill     | Show password / Hide password changes masking. Login failure is shown inline.                                                                                       |

Observed English control attributes

- **Organisation id** (input). Placeholder “write id here..”.
- **Mobile number** (input). Placeholder “write mobile number here..”.

<a id="form-auth-password"></a>

### AUTH-PASSWORD · Change password

**Access** All · **Data entry / preference** · **Submit** Change password. Shows success, clears the old session and returns to login. The new password is needed to sign in again.

**Entry pages** [/change-password](#page-change-password).

**Source** [page.tsx](../web/src/app/change-password/page.tsx), [auth.controller.ts](../backend/src/auth/auth.controller.ts), [auth.service.ts](../backend/src/auth/auth.service.ts).

3 required. First login with an issued temporary password routes here, as does Change password from the application menu. Form success includes a return-to-login flow.

| Label                | Control  | Requirement | Initial value or placeholder | Options, conditions and validation                                         |
| -------------------- | -------- | ----------- | ---------------------------- | -------------------------------------------------------------------------- |
| Current password     | Password | Required    | Blank                        | Must match existing password. Can show or hide.                            |
| New password         | Password | Required    | Blank                        | Minimum 8 characters; must differ from current password. Can show or hide. |
| Confirm new password | Password | Required    | Blank                        | Must match new password. Local confirmation, omitted from API.             |

<a id="form-public-enquiry"></a>

### PUBLIC-ENQUIRY · Company enquiry

**Access** Public · **Data entry / preference** · **Submit** Next → Send enquiry. Advances the validated steps, then displays sent status or a contact fallback.

**Entry pages** [/get-started](#page-get-started).

**Source** [enquiry-form.tsx](../web/src/features/site/components/enquiry-form.tsx).

Three steps in order. You 2 required; Company 1 required + 1 optional; Work 0 required + 3 optional. Seven controls overall, three required. Back preserves draft. Final submit revisits the first invalid step.

| Label        | Control      | Requirement | Initial value or placeholder | Options, conditions and validation                                          |
| ------------ | ------------ | ----------- | ---------------------------- | --------------------------------------------------------------------------- |
| Name         | Text         | Required    | Blank                        | Trimmed. Browser name autocomplete.                                         |
| Mobile       | Telephone    | Required    | Blank; 9876543210            | Digit/phone validation; phone autocomplete.                                 |
| Company name | Text         | Required    | Blank                        | Organisation autocomplete.                                                  |
| City         | Text         | Optional    | Blank                        | Address-level2 autocomplete.                                                |
| Sites        | Numeric text | Optional    | Blank                        | Number of sites, context in enquiry message.                                |
| Team size    | Numeric text | Optional    | Blank                        | Team size, context in enquiry message.                                      |
| Message      | Textarea     | Optional    | Blank                        | Three visible rows; draft included with caller details in outbound enquiry. |

<a id="form-admin-login"></a>

### ADMIN-LOGIN · Platform admin sign-in

**Access** Platform Admin · **Data entry / preference** · **Submit** Sign in. Opens /admin with a separate admin session.

**Entry pages** [/admin/login](#page-admin-login).

**Source** [login-form.tsx](../web/src/app/admin/login/login-form.tsx), [admin.controller.ts](../backend/src/admin/admin.controller.ts), [admin.service.ts](../backend/src/admin/admin.service.ts).

2 required, both blank.

| Label    | Control  | Requirement | Initial value or placeholder | Options, conditions and validation                                            |
| -------- | -------- | ----------- | ---------------------------- | ----------------------------------------------------------------------------- |
| Username | Text     | Required    | Blank                        | Trimmed; admin credentials are separate from tenant logins.                   |
| Password | Password | Required    | Blank                        | Show password / Hide password. Credentials required and admin must be active. |

<a id="form-admin-company"></a>

### ADMIN-COMPANY · Add a company

**Access** Platform Admin · **Data entry / preference** · **Submit** Create company. Provisions company and first Owner, refreshes company list and opens the credential handover card.

**Entry pages** [/admin](#page-admin).

**Source** [new-org-form.tsx](../web/src/features/admin/screens/admin-console/sections/new-org-form.tsx), [admin.controller.ts](../backend/src/admin/admin.controller.ts), [admin.service.ts](../backend/src/admin/admin.service.ts).

4 required. Generated password and composed Owner login are shown read-only in handover.

| Label           | Control   | Requirement | Initial value or placeholder  | Options, conditions and validation                                                                                       |
| --------------- | --------- | ----------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Organisation id | Text      | Required    | Blank; scc                    | Normalised and unique, 2–16 characters; identifier rules from shared username helper. Proposed Owner login is previewed. |
| Company name    | Text      | Required    | Blank; Shree Construction Co. | Trimmed, 1–120 characters.                                                                                               |
| Owner name      | Text      | Required    | Blank                         | Trimmed, 1–120 characters.                                                                                               |
| Owner mobile    | Telephone | Required    | Blank; 9876543210             | Indian 10-digit mobile; stored normalized. Generated temporary password forces change.                                   |

<a id="form-admin-owner"></a>

### ADMIN-OWNER · Add owner

**Access** Platform Admin · **Data entry / preference** · **Submit** Add. Adds an Owner to the selected company and displays generated credentials.

**Entry pages** [/admin](#page-admin).

**Source** [org-list.tsx](../web/src/features/admin/screens/admin-console/sections/org-list.tsx), [admin.controller.ts](../backend/src/admin/admin.controller.ts), [admin.service.ts](../backend/src/admin/admin.service.ts).

2 required. Company fixed by selected row.

| Label        | Control   | Requirement | Initial value or placeholder | Options, conditions and validation                    |
| ------------ | --------- | ----------- | ---------------------------- | ----------------------------------------------------- |
| Owner name   | Text      | Required    | Blank                        | Trimmed, 1–120 characters.                            |
| Owner mobile | Telephone | Required    | Blank                        | 10-digit number; composed username unique in company. |

<a id="form-admin-search"></a>

### ADMIN-SEARCH · Search companies

**Access** Platform Admin · **Search/filter** · **Submit** Live. Filters by company name, ID or Owner.

**Entry pages** [/admin](#page-admin).

**Source** [org-list.tsx](../web/src/features/admin/screens/admin-console/sections/org-list.tsx), [admin.controller.ts](../backend/src/admin/admin.controller.ts), [admin.service.ts](../backend/src/admin/admin.service.ts).

1 optional control, live.

| Label            | Control | Requirement | Initial value or placeholder                     | Options, conditions and validation |
| ---------------- | ------- | ----------- | ------------------------------------------------ | ---------------------------------- |
| Search companies | Text    | Optional    | Blank; Search company, organisation id, or owner | Matches current company list.      |

<a id="form-kh-give"></a>

### KH-GIVE · Give money (work cash)

**Access** O M A · **Data entry / preference** · **Submit** Save entry. Books a GIVE work-cash transfer, clears form and refreshes balances and history.

**Entry pages** [/owner/khata/give](#page-owner-khata-give), [/site-manager/khata/give](#page-site-manager-khata-give), [/accountant/khata/give](#page-accountant-khata-give).

**Source** [money-form.tsx](../web/src/features/khata/screens/khata/sections/money-form.tsx), [cash-transfers.controller.ts](../backend/src/cash-transfers/cash-transfers.controller.ts), [cash-transfers.service.ts](../backend/src/cash-transfers/cash-transfers.service.ts).

3 required + 1 optional = 4 with photos hidden; 3 required + 2 optional = 5 with photos enabled. Owner's outer Site selector is KH-SITE. No edit form in history. Eligible unverified entries have Void followed by confirmation. History → row opens Entry details on the same URL.

| Label                               | Control                | Requirement           | Initial value or placeholder | Options, conditions and validation                                                                                                                                                                                                                 |
| ----------------------------------- | ---------------------- | --------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Person                              | Dropdown               | Required              | Blank; Select person         | Active /users, role-scoped, labelled name (role). O targets A/M/D/W in selected site, M targets D/W, A targets M/D/W. Eligibility also depends on backend scope and khata flag. “Pick a person.” No candidates replaces the form with empty state. |
| Amount (₹)                          | Decimal number         | Required              | Blank                        | Step 0.01; converted to rounded integer paise and must be positive. “Enter an amount greater than 0.”                                                                                                                                              |
| Date                                | Business-date dropdown | Required              | Kolkata today                | O today + previous 7 days; M/A today + previous 2 days. Server rejects future dates and has no past window for transfers.                                                                                                                          |
| Payment proof (UPI/bank screenshot) | Image group            | Optional, conditional | Empty                        | Up to 4 images, appears when company photo flag enables it. Upload failures can save transfer and display warning.                                                                                                                                 |
| Note (optional)                     | Text                   | Optional              | Blank                        | Trimmed, API maximum 2,000 characters, blank omitted.                                                                                                                                                                                              |

Observed English control attributes

- **Person** (select). Fixed options Select person.
- **Amount (₹)** (input). min 0. step 0.01.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- give at [/site-manager/khata/give](https://techbuilder.pooniya.com/site-manager/khata/give) → Person, Amount (₹), Date, Note (optional).
- give at [/owner/khata/give](https://techbuilder.pooniya.com/owner/khata/give) → Site, Person, Amount (₹), Date, Note (optional).

<a id="form-kh-receive"></a>

### KH-RECEIVE · Receive money (work cash)

**Access** O M A · **Data entry / preference** · **Submit** Save entry. Books a RETURN work-cash transfer from the selected person and refreshes balances and history.

**Entry pages** [/owner/khata/receive](#page-owner-khata-receive), [/site-manager/khata/receive](#page-site-manager-khata-receive), [/accountant/khata/receive](#page-accountant-khata-receive).

**Source** [money-form.tsx](../web/src/features/khata/screens/khata/sections/money-form.tsx), [cash-transfers.controller.ts](../backend/src/cash-transfers/cash-transfers.controller.ts), [cash-transfers.service.ts](../backend/src/cash-transfers/cash-transfers.service.ts).

3 required + 1 optional = 4 with photos hidden; 3 required + 2 optional = 5 with photos enabled. Owner's outer Site selector is KH-SITE. No edit form in history. Eligible unverified entries have Void followed by confirmation. History → row opens Entry details on the same URL.

| Label                               | Control                | Requirement           | Initial value or placeholder | Options, conditions and validation                                                                                                                                                                                                                 |
| ----------------------------------- | ---------------------- | --------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Person                              | Dropdown               | Required              | Blank; Select person         | Active /users, role-scoped, labelled name (role). O targets A/M/D/W in selected site, M targets D/W, A targets M/D/W. Eligibility also depends on backend scope and khata flag. “Pick a person.” No candidates replaces the form with empty state. |
| Amount (₹)                          | Decimal number         | Required              | Blank                        | Step 0.01; converted to rounded integer paise and must be positive. “Enter an amount greater than 0.”                                                                                                                                              |
| Date                                | Business-date dropdown | Required              | Kolkata today                | O today + previous 7 days; M/A today + previous 2 days. Server rejects future dates and has no past window for transfers.                                                                                                                          |
| Payment proof (UPI/bank screenshot) | Image group            | Optional, conditional | Empty                        | Up to 4 images, appears when company photo flag enables it. Upload failures can save transfer and display warning.                                                                                                                                 |
| Note (optional)                     | Text                   | Optional              | Blank                        | Trimmed, API maximum 2,000 characters, blank omitted.                                                                                                                                                                                              |

Observed English control attributes

- **Person** (select). Fixed options Select person.
- **Amount (₹)** (input). min 0. step 0.01.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- receive at [/site-manager/khata/receive](https://techbuilder.pooniya.com/site-manager/khata/receive) → Person, Amount (₹), Date, Note (optional).
- receive at [/owner/khata/receive](https://techbuilder.pooniya.com/owner/khata/receive) → Site, Person, Amount (₹), Date, Note (optional).

<a id="form-kh-salary"></a>

### KH-SALARY · Give salary

**Access** O M A · **Data entry / preference** · **Submit** Save entry. Books the salary or personal transfer and updates history and balances.

**Entry pages** [/owner/khata/salary](#page-owner-khata-salary), [/site-manager/khata/salary](#page-site-manager-khata-salary), [/accountant/khata/salary](#page-accountant-khata-salary).

**Source** [money-form.tsx](../web/src/features/khata/screens/khata/sections/money-form.tsx), [cash-transfers.controller.ts](../backend/src/cash-transfers/cash-transfers.controller.ts), [cash-transfers.service.ts](../backend/src/cash-transfers/cash-transfers.service.ts).

4 required + 1 optional = 5 with photos hidden; 4 required + 2 optional = 6 with photos enabled. Site selector is KH-SITE. The Accountant's entry is verified immediately; Owner/Site Manager entries await the Accountant. Salary/personal direction is fixed GIVE.

| Label                               | Control                | Requirement                  | Initial value or placeholder | Options, conditions and validation                                                                               |
| ----------------------------------- | ---------------------- | ---------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Person                              | Dropdown               | Required                     | Blank; Select person         | Active scoped /users. O targets A/M/S/D/W in selected site; M targets S/D/W; A targets M/S/D/W. “Pick a person.” |
| Amount (₹)                          | Decimal number         | Required                     | Blank                        | Step 0.01, rounded paise >0; “Enter an amount greater than 0.”                                                   |
| Date                                | Business-date dropdown | Required                     | Kolkata today                | O 7 past days, M/A 2 past days.                                                                                  |
| Given via                           | Dropdown               | Required choice with default | Cash                         | Cash, UPI / Bank.                                                                                                |
| Payment proof (UPI/bank screenshot) | Image group            | Optional, conditional        | Empty                        | Company photo flag, max 4.                                                                                       |
| Note (optional)                     | Text                   | Optional                     | Blank                        | Trim up to 2,000 characters.                                                                                     |

Observed English control attributes

- **Person** (select). Fixed options Select person.
- **Amount (₹)** (input). min 0. step 0.01.
- **Given via** (select). Fixed options Cash, UPI / Bank.

<a id="form-kh-expense"></a>

### KH-EXPENSE · Expense

**Access** O M · **Data entry / preference** · **Submit** Save expense / Send for approval. Records a direct expense or creates an approval request and refreshes recent entries.

**Entry pages** [/owner/khata/expense/form](#page-owner-khata-expense-form), [/site-manager/expense](#page-site-manager-expense), [/site-manager/khata/expense/form](#page-site-manager-khata-expense-form).

**Source** [expense-form.tsx](../web/src/features/khata/screens/expense-entry/sections/expense-form.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

No shops/photos 3 required + 1 optional = 4. If shops are enabled, Cash 4 required + 1 optional = 5, On credit at Vendor 5 required + 1 optional = 6. Add 2 optional controls with company photos enabled and 1 optional with subcategories. Other moves Remark from optional to required. The role's fixed Site is shown outside the field list; Owner site selector is KH-SITE. No edit mode. Tap a recent row to open read-only expense detail in place.

| Label                                 | Control                | Requirement                        | Initial value or placeholder | Options, conditions and validation                                                                                                                                                                         |
| ------------------------------------- | ---------------------- | ---------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Date                                  | Business-date dropdown | Required                           | Kolkata today                | Today plus previous 7 days for O/M. Direct entry policy can send to approval when configured cap or server window is exceeded.                                                                             |
| Category                              | Choice buttons         | Required                           | None selected                | Enabled site categories or company defaults. Food, Supplies, Transport, Labour, Repair, Other in default/demo. “Pick a category.”                                                                          |
| Subcategory                           | Choice buttons         | Optional, conditional              | None selected                | Site-configured choices under selected category. Changing Category clears this.                                                                                                                            |
| Amount (₹)                            | Decimal number         | Required                           | Blank                        | Step 0.01, finite positive rounded paise. “Enter an amount greater than 0.” Above the direct limit changes action to Send for approval.                                                                    |
| Paid by                               | Choice buttons         | Required with default, conditional | Cash                         | Cash, On credit at Vendor. Shown when vendor field enabled and a site or org-wide vendor exists.                                                                                                           |
| Shop                                  | Dropdown               | Required on credit                 | Blank; Select shop           | Eligible vendors from selected site plus global vendors. “Pick a shop.” Removed on Cash.                                                                                                                   |
| Bill / receipt photo (optional)       | Image group            | Optional, conditional              | Empty                        | 1 attachment under company photos flag.                                                                                                                                                                    |
| More photos (optional)                | Image group            | Optional, conditional              | Empty                        | Up to 2 under company photos flag.                                                                                                                                                                         |
| Remark (optional) / Remark (required) | Textarea               | Conditional required on Other      | Blank; Anything to add?      | Trim to 2,000 API characters. “Say what this expense is” for Other. Applies to both payment branches. No Bill Number control; API field billNo is optional up to 120 chars and this form does not send it. |

Observed English control attributes

- **Amount (₹)** (input). min 0. step 0.01.
- **Remark (optional)** (textarea). Placeholder “Anything to add?”.
- **Shop** (select). Fixed options Select shop.
- **Remark (required)** (textarea). Placeholder “Anything to add?”.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- cash at [/owner/khata/expense/form](https://techbuilder.pooniya.com/owner/khata/expense/form) → Site, Date, Amount (₹), Remark (optional).
- cash at [/site-manager/khata/expense/form](https://techbuilder.pooniya.com/site-manager/khata/expense/form) → Date, Amount (₹), Remark (optional).
- credit at [/owner/khata/expense/form](https://techbuilder.pooniya.com/owner/khata/expense/form) → Site, Date, Amount (₹), Shop, Remark (optional).
- other at [/site-manager/khata/expense/form](https://techbuilder.pooniya.com/site-manager/khata/expense/form) → Date, Amount (₹), Remark (required).
- other at [/owner/khata/expense/form](https://techbuilder.pooniya.com/owner/khata/expense/form) → Site, Date, Amount (₹), Shop, Remark (required).

<a id="form-kh-request"></a>

### KH-REQUEST · New expense request

**Access** S D W · **Data entry / preference** · **Submit** Send request. Shows submitted status, resets fields and refreshes request history.

**Entry pages** [/supervisor/khata/form](#page-supervisor-khata-form), [/driver/khata/form](#page-driver-khata-form), [/worker/khata/form](#page-worker-khata-form).

**Source** [expense-request-form.tsx](../web/src/features/khata/screens/expense-request/sections/expense-request-form.tsx), [approvals.controller.ts](../backend/src/approvals/approvals.controller.ts), [approvals.service.ts](../backend/src/approvals/approvals.service.ts).

Base 3 required. Cash with selector adds one required defaulted choice; credit adds that choice plus one required Shop. Remark and combined attachment group each contribute one optional control when configured. Example demo with Remark and no photos is Cash 4 required + 1 optional = 5; credit 5 required + 1 optional = 6. No edit mode. A pending item can expose Cancel.

| Label             | Control        | Requirement                        | Initial value or placeholder | Options, conditions and validation                                                                                                                                                     |
| ----------------- | -------------- | ---------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Amount (₹)        | Decimal number | Required                           | Blank                        | Step 0.01; rounded paise >0. W/D request cap inherited from site then org, with localized amount-over-cap message; S has no W/D cap. “Enter an amount greater than 0.”                 |
| Date              | Dropdown       | Required                           | Kolkata today                | D/W default to today plus one prior day, configurable through company requestBackdateDays. Supervisor always gets today and yesterday in the picker. Backend enforces scope and dates. |
| Category          | Choice buttons | Required                           | Blank                        | Enabled site or org categories. “Pick a category.”                                                                                                                                     |
| Paid by           | Choice buttons | Required with default, conditional | Cash                         | Cash, On credit at Vendor. Only if enabled and an eligible shop exists.                                                                                                                |
| Shop              | Dropdown       | Required on credit                 | Blank; Select shop           | Site or global vendors. “Pick a shop.”                                                                                                                                                 |
| Photos (optional) | Image group    | Optional, conditional              | Empty                        | Company flag and site bill/extra photo toggles. Maximum 3 with extra photos or 1 with bill-only.                                                                                       |
| Remark (optional) | Textarea       | Optional, conditional              | Blank                        | Site toggle controls visibility. Site configured controls govern the request; Bill Number is absent.                                                                                   |

Observed English control attributes

- **Amount (₹)** (input). min 0. step 0.01.
- **Remark (optional)** (textarea). Placeholder “Anything to add?”.
- **Shop** (select). Fixed options Select shop.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- cash at [/driver/khata/form](https://techbuilder.pooniya.com/driver/khata/form) → Amount (₹), Date, Remark (optional).
- credit at [/worker/khata/form](https://techbuilder.pooniya.com/worker/khata/form) → Amount (₹), Date, Shop, Remark (optional).

<a id="form-kh-vendor"></a>

### KH-VENDOR · Add vendor

**Access** O M A · **Data entry / preference** · **Submit** Add vendor. Creates vendor, resets and refreshes the ledger/list.

**Entry pages** [/owner/khata/vendors/add](#page-owner-khata-vendors-add), [/site-manager/khata/vendors/add](#page-site-manager-khata-vendors-add), [/accountant/khata/vendors/add](#page-accountant-khata-vendors-add).

**Source** [create-vendor-form.tsx](../web/src/features/khata/screens/vendors/sections/create-vendor-form.tsx), [vendors.controller.ts](../backend/src/vendors/vendors.controller.ts), [vendors.service.ts](../backend/src/vendors/vendors.service.ts).

M/A: 1 required + 2 optional = 3. Owner: an internal Site picker precedes these controls, for up to 4 editable controls. The outer Khata site scope is KH-SITE.

| Label                     | Control        | Requirement | Initial value or placeholder | Options, conditions and validation                                                                          |
| ------------------------- | -------------- | ----------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Site                      | Dropdown       | Conditional | Hub-selected / current site  | Owner only, initially prefilled by the hub default. Other roles create under backend-resolved access scope. |
| Shop name                 | Text           | Required    | Blank                        | Trimmed; “Enter the shop name.”                                                                             |
| Phone (optional)          | Telephone/text | Optional    | Blank                        | Vendor contact value; backend max length applies.                                                           |
| What they sell (optional) | Text           | Optional    | Blank                        | Trim and omit empty value.                                                                                  |

<a id="form-kh-vendor-pay"></a>

### KH-VENDOR-PAY · Record a payment

**Access** O M A · **Data entry / preference** · **Submit** Save payment. Records payment or refund and refreshes the vendor balance/history.

**Entry pages** [/owner/khata/vendors/pay](#page-owner-khata-vendors-pay), [/owner/khata/vendors/[vendorId]/pay](#page-owner-khata-vendors-vendorid-pay), [/site-manager/khata/vendors/pay](#page-site-manager-khata-vendors-pay), [/site-manager/khata/vendors/[vendorId]/pay](#page-site-manager-khata-vendors-vendorid-pay), [/accountant/khata/vendors/pay](#page-accountant-khata-vendors-pay), [/accountant/khata/vendors/[vendorId]/pay](#page-accountant-khata-vendors-vendorid-pay).

**Source** [record-payment-form.tsx](../web/src/features/khata/screens/vendors/sections/record-payment-form.tsx), [record-payment-page.tsx](../web/src/features/khata/screens/vendors/sections/record-payment-page.tsx), [vendors.controller.ts](../backend/src/vendors/vendors.controller.ts), [vendors.service.ts](../backend/src/vendors/vendors.service.ts).

Landing initially 1 required vendor picker. After pick 4 required + 1 optional = 5; from a vendor detail 3 required + 1 optional = 4, vendor read-only from route. Same ID for Payment and Receipt variants.

| Label                                 | Control            | Requirement              | Initial value or placeholder | Options, conditions and validation                                                                |
| ------------------------------------- | ------------------ | ------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------- |
| Which vendor?                         | Dropdown           | Required in global entry | Blank; select a vendor       | Visible site/global vendors. No vendors gives empty state. Scope and ownership checked on server. |
| Direction                             | Choice buttons     | Required with default    | Payment                      | Payment and Receipt. Labels change the amount caption for money out/in.                           |
| Amount paid (₹) / Amount received (₹) | Decimal number     | Required                 | Blank                        | Step 0.01, rounded positive paise. “Enter an amount greater than 0.”                              |
| Date                                  | Native date picker | Required                 | Kolkata today                | Max today, native browser calendar.                                                               |
| Note (optional)                       | Text               | Optional                 | Blank                        | Sent only when trimmed text is nonempty.                                                          |

Observed English control attributes

- **Amount paid (₹)** (input). min 0. step 0.01.
- **Which vendor?** (select). Fixed options Choose a vendor.

<a id="form-kh-approve"></a>

### KH-APPROVE · Approval decision

**Access** O M A · **Data entry / preference** · **Submit** Approve / Reject. Writes decision and refreshes queue. Final category appears on an applicable expense request.

**Entry pages** [/owner/khata/approvals](#page-owner-khata-approvals), [/site-manager/khata/approvals](#page-site-manager-khata-approvals), [/accountant/khata/approvals](#page-accountant-khata-approvals).

**Source** [decide-panel.tsx](../web/src/features/approvals/screens/approvals/sections/decide-panel.tsx), [approvals.controller.ts](../backend/src/approvals/approvals.controller.ts), [approvals.service.ts](../backend/src/approvals/approvals.service.ts).

Pending approval row → decision panel. Expense approval 1 required prefilled category + 1 optional comment; reject / non-expense variant 0 required + 1 optional comment (category only applies to approval). Status determines action availability. Supervisor vehicle decision listed under FLEET-DECIDE.

| Label              | Control  | Requirement            | Initial value or placeholder | Options, conditions and validation                                                              |
| ------------------ | -------- | ---------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------- |
| Final category     | Dropdown | Conditional, prefilled | Submitted expense category   | Expense categories; reviewer override sent on approval where applicable.                        |
| Comment (optional) | Textarea | Optional               | Blank                        | Trimmed, up to 2,000 characters by API. Decision only on a pending request within review scope. |

<a id="form-kh-flag"></a>

### KH-FLAG · Verification flag

**Access** A · **Data entry / preference** · **Submit** Flag. Records verification flag/remark and refreshes queue.

**Entry pages** [/accountant/verify](#page-accountant-verify), [/accountant/khata/approvals](#page-accountant-khata-approvals), [/accountant/khata/verify](#page-accountant-khata-verify), [/accountant/khata/verify/expenses](#page-accountant-khata-verify-expenses), [/accountant/khata/verify/transfers](#page-accountant-khata-verify-transfers).

**Source** [verify-flag-panel.tsx](../web/src/features/approvals/screens/approvals/sections/verify-flag-panel.tsx), [index.tsx](../web/src/features/khata/screens/verify/index.tsx), [cash-transfers.controller.ts](../backend/src/cash-transfers/cash-transfers.controller.ts), [cash-transfers.service.ts](../backend/src/cash-transfers/cash-transfers.service.ts).

Row → Flag reveals one remark field and confirm/cancel. Verify is a direct action. Eligible items and flag availability vary by queue.

| Label              | Control  | Requirement            | Initial value or placeholder | Options, conditions and validation                                               |
| ------------------ | -------- | ---------------------- | ---------------------------- | -------------------------------------------------------------------------------- |
| What didn't match? | Textarea | Required when flagging | Blank                        | “A note is required to flag”. Up to 2,000 characters by the verification schema. |

<a id="form-kh-site"></a>

### KH-SITE · Site picker

**Access** O · **Search/filter** · **Submit** Live. Scopes results and eligible people. Owner begins at first site, can choose All sites.

**Entry pages** [/owner/khata](#page-owner-khata), [/owner/khata/approvals](#page-owner-khata-approvals), [/owner/khata/expense](#page-owner-khata-expense), [/owner/khata/give](#page-owner-khata-give), [/owner/khata/receive](#page-owner-khata-receive), [/owner/khata/rollup](#page-owner-khata-rollup), [/owner/khata/salary](#page-owner-khata-salary), [/owner/khata/vendors](#page-owner-khata-vendors), [/owner/khata/expense/form](#page-owner-khata-expense-form), [/owner/khata/vendors/[vendorId]](#page-owner-khata-vendors-vendorid), [/owner/khata/vendors/add](#page-owner-khata-vendors-add), [/owner/khata/vendors/pay](#page-owner-khata-vendors-pay), [/owner/khata/vendors/[vendorId]/history](#page-owner-khata-vendors-vendorid-history), [/owner/khata/vendors/[vendorId]/pay](#page-owner-khata-vendors-vendorid-pay).

**Source** [index.tsx](../web/src/features/khata/screens/khata-hub/index.tsx), [cash-transfers.controller.ts](../backend/src/cash-transfers/cash-transfers.controller.ts), [cash-transfers.service.ts](../backend/src/cash-transfers/cash-transfers.service.ts).

1 defaulted choice. Available to Owner on landing and money desk pages where the site card is mounted.

| Label | Control  | Requirement              | Initial value or placeholder | Options, conditions and validation                                                                                                          |
| ----- | -------- | ------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Site  | Dropdown | Optional browsing filter | First site                   | Accessible site name (code), plus All sites. All sites is org-wide read context. Select a site before scope-specific expense/vendor writes. |

<a id="form-kh-history-filter"></a>

### KH-HISTORY-FILTER · Cash entries filters

**Access** O M A · **Search/filter** · **Submit** Live. Filters the full-history in-page view.

**Entry pages** [/owner/khata/give](#page-owner-khata-give), [/owner/khata/receive](#page-owner-khata-receive), [/owner/khata/salary](#page-owner-khata-salary), [/site-manager/khata/give](#page-site-manager-khata-give), [/site-manager/khata/receive](#page-site-manager-khata-receive), [/site-manager/khata/salary](#page-site-manager-khata-salary), [/accountant/khata/give](#page-accountant-khata-give), [/accountant/khata/receive](#page-accountant-khata-receive), [/accountant/khata/salary](#page-accountant-khata-salary).

**Source** [full-history-page.tsx](../web/src/features/khata/screens/khata/sections/full-history-page.tsx), [cash-transfers.controller.ts](../backend/src/cash-transfers/cash-transfers.controller.ts), [cash-transfers.service.ts](../backend/src/cash-transfers/cash-transfers.service.ts).

Up to three groups where supplied. History expands list, then View all opens an in-page full view.

| Label        | Control        | Requirement | Initial value or placeholder | Options, conditions and validation         |
| ------------ | -------------- | ----------- | ---------------------------- | ------------------------------------------ |
| Date range   | Choice buttons | Optional    | Default history range        | Presets and underlying Asia/Kolkata dates. |
| Person       | Dropdown       | Optional    | Everyone                     | Visible scoped people.                     |
| Flagged only | Toggle         | Optional    | Off                          | Shows flagged transfers.                   |

<a id="form-kh-verify-filter"></a>

### KH-VERIFY-FILTER · Verification queue filters

**Access** A · **Search/filter** · **Submit** Live. Changes pending/done/flagged queue and date where exposed.

**Entry pages** [/accountant/verify](#page-accountant-verify), [/accountant/khata/verify](#page-accountant-khata-verify), [/accountant/khata/verify/expenses](#page-accountant-khata-verify-expenses), [/accountant/khata/verify/salary](#page-accountant-khata-verify-salary), [/accountant/khata/verify/transfers](#page-accountant-khata-verify-transfers), [/accountant/khata/verify/vendor-payments](#page-accountant-khata-verify-vendor-payments).

**Source** [index.tsx](../web/src/features/khata/screens/verify/index.tsx), [cash-transfers.controller.ts](../backend/src/cash-transfers/cash-transfers.controller.ts), [cash-transfers.service.ts](../backend/src/cash-transfers/cash-transfers.service.ts).

Filters vary by subqueue. Pending/done and flagged may also appear as separate page sections. Inspect queue-specific actions in page tree.

| Label  | Control      | Requirement | Initial value or placeholder | Options, conditions and validation         |
| ------ | ------------ | ----------- | ---------------------------- | ------------------------------------------ |
| Status | Choice chips | Optional    | Pending                      | Pending, Done, Flagged where shown.        |
| Date   | Range chips  | Optional    | Today or default window      | Select a past window for completed checks. |

<a id="form-approval-filter"></a>

### APPROVAL-FILTER · Approvals filters

**Access** O M A S · **Search/filter** · **Submit** Live. Scopes review queue by status/type and site where applicable.

**Entry pages** [/owner/khata/approvals](#page-owner-khata-approvals), [/site-manager/khata/approvals](#page-site-manager-khata-approvals), [/accountant/khata/approvals](#page-accountant-khata-approvals), [/supervisor/approvals](#page-supervisor-approvals).

**Source** [filters-card.tsx](../web/src/features/approvals/screens/approvals/sections/filters-card.tsx), [approvals.controller.ts](../backend/src/approvals/approvals.controller.ts), [approvals.service.ts](../backend/src/approvals/approvals.service.ts).

One status input, plus editable Site where available. Type is narrowed by mount role and source.

| Label  | Control             | Requirement           | Initial value or placeholder | Options, conditions and validation |
| ------ | ------------------- | --------------------- | ---------------------------- | ---------------------------------- |
| Site   | Site tabs / chooser | Optional, conditional | First / All where offered    | Accessible sites.                  |
| Status | Choice buttons      | Optional              | Pending                      | Pending, Approved, Rejected, All.  |

<a id="form-prog-report"></a>

### PROG-REPORT · Site progress report

**Access** O M S · **Data entry / preference** · **Submit** Save report. Adds report and refreshes today plus history. Multiple reports per site/day allowed.

**Entry pages** [/owner/progress/report](#page-owner-progress-report), [/site-manager/progress/report](#page-site-manager-progress-report), [/supervisor/progress/report](#page-supervisor-progress-report).

**Source** [progress-form.tsx](../web/src/features/progress/screens/progress/sections/progress-form.tsx), [report-page.tsx](../web/src/features/progress/screens/progress-hub/sections/report-page.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

Date + text = 2 controls when photos are off (both required). Photos on adds 2 optional image groups; requirement becomes text or at least one attached photo. Owner site selector may add one required input, other roles use assigned site.

| Label                            | Control             | Requirement                   | Initial value or placeholder                 | Options, conditions and validation                                          |
| -------------------------------- | ------------------- | ----------------------------- | -------------------------------------------- | --------------------------------------------------------------------------- |
| Site                             | Picker or read-only | Conditional                   | First live site for O; assigned site for M/S | Changes report and history scope.                                           |
| Date                             | Dropdown            | Required                      | Kolkata today                                | Business-date window O/M 7 prior days, S 1 prior day in UI.                 |
| What was done today              | Textarea            | Required unless photo present | Blank; Describe today’s work…                | Trim text. “Write something, or attach a photo.”                            |
| Site photos (optional, up to 20) | Image group         | Optional, conditional         | Empty                                        | Maximum 20, hidden when photos disabled.                                    |
| Bill photos (optional)           | Image group         | Optional, conditional         | Empty                                        | Up to 4 bill photos when enabled, independently of the 20 site photo slots. |

Observed English control attributes

- **What was done today** (textarea). Placeholder “Describe today’s work…”.

<a id="form-prog-start"></a>

### PROG-START · Start of day

**Access** D · **Data entry / preference** · **Submit** Save start reading. Saves the current driver's morning meter record.

**Entry pages** [/driver/progress](#page-driver-progress).

**Source** [morning-form.tsx](../web/src/features/progress/screens/driver-progress/sections/morning-form.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

KM/Hours 1 required meter; BOTH 2 required meters. Photos on adds 1 required meter-photo input and 1 optional extra-photo group. Photos off leaves the required meter(s) only. Driver, vehicle, date and tracking mode are derived.

| Label                                          | Control     | Requirement            | Initial value or placeholder | Options, conditions and validation                                                        |
| ---------------------------------------------- | ----------- | ---------------------- | ---------------------------- | ----------------------------------------------------------------------------------------- |
| Meter photo                                    | Camera/file | Required when shown    | Empty                        | Organisation photo toggle. Missing image gives inline error.                              |
| Start odometer (km) / Start hour meter (hours) | Number      | Required where metered | Blank                        | Nonnegative. BOTH uses odometer first then a second hour-meter decimal input (0.01 step). |
| Extra photos                                   | Image group | Optional, conditional  | Empty                        | Up to 3. Save posts vehicle start once, locks start display for the date.                 |

Observed English control attributes

- **Start odometer (km)** (input). min 0.
- **Start hour meter (hours)** (input). min 0. step 0.01.

<a id="form-prog-end"></a>

### PROG-END · End of day

**Access** D · **Data entry / preference** · **Submit** Save end reading. Saves evening record and calculated day totals.

**Entry pages** [/driver/progress](#page-driver-progress).

**Source** [evening-form.tsx](../web/src/features/progress/screens/driver-progress/sections/evening-form.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

After Start of day is saved: KM or HOURS with photos off 1 required + 3 optional = 4; BOTH with photos off 2 required + 3 optional = 5. Photos enabled adds one required Meter photo, making 5 or 6 controls. Hours worked, Loads count and Note are optional. Start readings are read-only.

| Label                                      | Control     | Requirement            | Initial value or placeholder | Options, conditions and validation                                                        |
| ------------------------------------------ | ----------- | ---------------------- | ---------------------------- | ----------------------------------------------------------------------------------------- |
| Meter photo                                | Camera/file | Required when shown    | Empty                        | “Take a photo of the meter before saving.” Photo field removed when disabled.             |
| End odometer (km) / End hour meter (hours) | Number      | Required where metered | Blank                        | Cannot be earlier than starting reading. BOTH adds hour-meter number.                     |
| Hours worked                               | Decimal     | Optional               | Blank                        | Nonnegative and step 0.5. “Two shifts? Add the hours together.”                           |
| Loads count                                | Integer     | Optional               | Blank                        | Nonnegative whole loads.                                                                  |
| Note                                       | Textarea    | Optional               | Blank                        | Trimmed, max 2,000 server characters. Vehicle and morning readings are read-only context. |

<a id="form-prog-site"></a>

### PROG-SITE · Progress site selector

**Access** O · **Search/filter** · **Submit** Live. Changes the active site and its filing status.

**Entry pages** [/owner/progress](#page-owner-progress), [/owner/progress/material](#page-owner-progress-material).

**Source** [index.tsx](../web/src/features/progress/screens/progress-hub/index.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

One scope chooser where available. Site may collapse to fixed info for a single-site user.

| Label | Control | Requirement     | Initial value or placeholder | Options, conditions and validation                                                  |
| ----- | ------- | --------------- | ---------------------------- | ----------------------------------------------------------------------------------- |
| Site  | Picker  | Defaulted scope | First available site         | Backend-scoped live site list; updates rows, dropdown candidates and summary reads. |

<a id="form-prog-activity"></a>

### PROG-ACTIVITY · Money activity filters

**Access** A · **Search/filter** · **Submit** Live. Changes scope of the read-only money-activity feed.

**Entry pages** [/accountant/progress](#page-accountant-progress).

**Source** [index.tsx](../web/src/features/progress/screens/accountant-progress/index.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

One optional range control for Done/recent activity.

| Label      | Control      | Requirement | Initial value or placeholder | Options, conditions and validation           |
| ---------- | ------------ | ----------- | ---------------------------- | -------------------------------------------- |
| Date range | Choice chips | Optional    | Initial view                 | Today, Yesterday, Last 7 days, Last 30 days. |

<a id="form-fuel-buy"></a>

### FUEL-BUY · Buy fuel stock

**Access** O M S · **Data entry / preference** · **Submit** Save. Adds a fuel-stock purchase, resets entry and updates stock and history.

**Entry pages** [/owner/fuel/buy](#page-owner-fuel-buy), [/site-manager/fuel/buy](#page-site-manager-fuel-buy), [/supervisor/fuel/buy](#page-supervisor-fuel-buy).

**Source** [buy-stock-page.tsx](../web/src/features/fuel/screens/supervisor-fuel/sections/buy-stock-page.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

4 required (litres, price, total, date) + 1 optional note = 5; with photos enabled 4 required + 2 optional = 6. Selecting a site takes place on the hub. Price and quantity fill the total, which remains editable. The server compares the total to litres × price.

| Label               | Control        | Requirement           | Initial value or placeholder | Options, conditions and validation                                                                              |
| ------------------- | -------------- | --------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Litres              | Decimal number | Required              | Blank                        | Positive, step 0.01.                                                                                            |
| Price per litre (₹) | Decimal number | Required              | Blank                        | Positive/finite. With quantity it can derive the amount.                                                        |
| Amount (₹)          | Decimal number | Required              | Blank                        | Auto-filled from positive litres × price and rounded to two decimals. Can be edited; server checks consistency. |
| Date                | Dropdown       | Required              | Today                        | Role window O/M 7 days and S 1 day backwards.                                                                   |
| Bill photo          | Image          | Optional, conditional | Empty                        | Single photo subject to org flag.                                                                               |
| Note (optional)     | Text           | Optional              | Blank                        | Trimmed, empty omitted.                                                                                         |

Observed English control attributes

- **Litres** (input). min 0. step 0.01.
- **Price per litre (₹)** (input). min 0. step 0.01.
- **Total amount (₹)** (input). min 0. step 0.01.

<a id="form-fuel-issue"></a>

### FUEL-ISSUE · Issue to vehicle

**Access** O M S · **Data entry / preference** · **Submit** Save. Creates vehicle issuance and updates stock and recent issuances.

**Entry pages** [/owner/fuel/issue](#page-owner-fuel-issue), [/site-manager/fuel/issue](#page-site-manager-fuel-issue), [/supervisor/fuel/issue](#page-supervisor-fuel-issue).

**Source** [issue-vehicle-page.tsx](../web/src/features/fuel/screens/supervisor-fuel/sections/issue-vehicle-page.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

Litres and Date required. Vehicle is required only if the chooser is displayed; a sole vehicle is fixed. Main meter and Note optional, with one additional optional hour reading for BOTH. Either enter both meters or leave both blank for BOTH. Add an optional photo when enabled. Thus fixed vehicle single-meter, photos off = 2 required + 2 optional; multi-vehicle BOTH with photos = 3 required + 4 optional.

| Label                  | Control           | Requirement              | Initial value or placeholder | Options, conditions and validation                                                              |
| ---------------------- | ----------------- | ------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------------- |
| Vehicle                | Dropdown or fixed | Required                 | Blank or sole vehicle        | Site vehicles, registration/name. Empty list replaces entry controls.                           |
| Litres                 | Decimal number    | Required                 | Blank                        | Positive. Cannot exceed available stock where known; server checks stock transactionally.       |
| Reading / Hour reading | Number            | Optional; paired in BOTH | Blank                        | Nonnegative; label and visibility follow tracking mode. BOTH gets second numeric hours control. |
| Date                   | Dropdown          | Required                 | Today                        | Role window.                                                                                    |
| Photo                  | Image             | Optional, conditional    | Empty                        | One file if enabled.                                                                            |
| Note (optional)        | Text              | Optional                 | Blank                        | Trimmed.                                                                                        |

Observed English control attributes

- **Litres** (input). min 0. step 0.01.
- **Odometer (km) — optional** (input). min 0. step 0.01.
- **Hour meter (hours)** (input). min 0. step 0.01.

<a id="form-fuel-entry"></a>

### FUEL-ENTRY · Log a fuel fill

**Access** O M · **Data entry / preference** · **Submit** Save fuel entry. Adds direct vehicle fuel record, resets and updates recent entries.

**Entry pages** [/owner/fuel/entry](#page-owner-fuel-entry), [/site-manager/fuel/entry](#page-site-manager-fuel-entry).

**Source** [index.tsx](../web/src/features/fuel/screens/fuel-entry/index.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

4 required (reading, litres, amount and date) with fixed vehicle. Add one required chooser when more than one eligible vehicle, one required hour reading in BOTH, and one optional receipt input when photos are enabled. The page site selector is counted as FUEL-SCOPE.

| Label         | Control  | Requirement              | Initial value or placeholder | Options, conditions and validation                                                                                                                                           |
| ------------- | -------- | ------------------------ | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vehicle       | Dropdown | Required when selectable | First eligible vehicle       | Eligible selected-site vehicles.                                                                                                                                             |
| Meter reading | Number   | Required                 | Blank                        | Nonnegative; second hour value shown for BOTH, step 0.01.                                                                                                                    |
| Litres        | Decimal  | Required                 | Blank                        | Positive, step 0.01.                                                                                                                                                         |
| Amount (₹)    | Decimal  | Required                 | Blank                        | Finite positive input. “Enter an amount greater than 0.” The web form always posts integer paise, although the shared fuel-log API permits an omitted amount in other flows. |
| Date          | Dropdown | Required                 | Today                        | O/M seven previous days.                                                                                                                                                     |
| Receipt photo | Image    | Optional, conditional    | Empty                        | One file with photos on.                                                                                                                                                     |

Observed English control attributes

- **Odometer / meter reading** (input). min 0.
- **Litres** (input). min 0. step 0.01.
- **Hour reading (hour meter)** (input). min 0. step 0.01.
- **Amount (₹)** (input). min 0. step 0.01.

<a id="form-fuel-self"></a>

### FUEL-SELF · How much fuel did you receive today?

**Access** D · **Data entry / preference** · **Submit** Save fuel entry. Creates a driver fill awaiting review, with matching candidates when available.

**Entry pages** [/driver/fuel/self-report](#page-driver-fuel-self-report).

**Source** [fuel-form-card.tsx](../web/src/features/fuel/screens/driver-fuel/sections/fuel-form-card.tsx), [use-driver-fuel.ts](../web/src/features/fuel/screens/driver-fuel/use-driver-fuel.ts), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

With one meter and photos off, Site stock / no payment has 3 required (meter, litres, payment source) + 1 optional (price) = 4. I paid money adds 1 required Amount = 5. On a shop’s khata (udhaar) adds required Shop and makes Price required = 5 required. BOTH adds 1 required meter; photos-enabled adds 2 optional attachment controls across branches. Current vehicle and Kolkata today are fixed.

| Label                        | Control     | Requirement                                    | Initial value or placeholder | Options, conditions and validation                                                                                            |
| ---------------------------- | ----------- | ---------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Odometer (km) / Hour reading | Number      | Required when metered                          | Blank                        | Current vehicle tracking. BOTH adds a separate hour reading after Litres. Meter ≥0.                                           |
| Litres                       | Decimal     | Required                                       | Blank                        | Positive step 0.01.                                                                                                           |
| Hour reading (hour meter)    | Decimal     | Required in BOTH                               | Blank                        | Nonnegative, step 0.01.                                                                                                       |
| Price per litre (₹)          | Decimal     | Required for vendor credit; otherwise optional | Blank                        | Nonnegative per-litre amount in rupees. Positive total required in self-paid branch.                                          |
| Payment source               | Radio group | Required with default                          | Site stock / no payment      | Site stock / no payment, I paid money, On a shop's khata (udhaar). Vendor without eligible choices shows an empty-shop state. |
| Amount (₹)                   | Decimal     | Conditional                                    | Blank                        | Self-pay amount; converted to paise.                                                                                          |
| Which shop?                  | Dropdown    | Required for vendor                            | Blank                        | Site/global vendors, mutually exclusive with paid-by-driver payload.                                                          |
| Receipt photo                | Image       | Optional, conditional                          | Empty                        | One file.                                                                                                                     |
| Odometer photos              | Image group | Optional, conditional                          | Empty                        | Up to 2.                                                                                                                      |

Observed English control attributes

- **Odometer (km)** (input). min 0.
- **Litres** (input). min 0. step 0.01.
- **Hour reading (hour meter)** (input). min 0. step 0.01.
- **Price per litre (₹)** (input). min 0. step 0.01.
- **Amount (₹)** (input). min 0. step 0.01.
- **Which shop?** (select). Fixed options Choose a shop.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- cash at [/driver/fuel/self-report](https://techbuilder.pooniya.com/driver/fuel/self-report) → Odometer (km), Litres, Hour reading (hour meter), Price per litre (₹), Amount (₹).
- vendor at [/driver/fuel/self-report](https://techbuilder.pooniya.com/driver/fuel/self-report) → Odometer (km), Litres, Hour reading (hour meter), Price per litre (₹), Which shop?.
- stock at [/driver/fuel/self-report](https://techbuilder.pooniya.com/driver/fuel/self-report) → Odometer (km), Litres, Hour reading (hour meter), Price per litre (₹).

<a id="form-fuel-ack"></a>

### FUEL-ACK · Fuel allotments to confirm

**Access** D · **Data entry / preference** · **Submit** Confirm / Flag. Acknowledges or flags pending issuance and refreshes list.

**Entry pages** [/driver/fuel](#page-driver-fuel).

**Source** [allotment-ack-card.tsx](../web/src/features/fuel/screens/driver-fuel/sections/allotment-ack-card.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

Confirm on single-meter vehicle: 1 required reading + optional remark. Flag adds required remark in place of the optional one. BOTH adds a second required meter. Company photos add one optional group when shown.

| Label                  | Control     | Requirement                    | Initial value or placeholder          | Options, conditions and validation                              |
| ---------------------- | ----------- | ------------------------------ | ------------------------------------- | --------------------------------------------------------------- |
| Reading / Hour reading | Numeric     | Required; second field in BOTH | Prefill where previous readings exist | Nonnegative. BOTH exposes a second meter.                       |
| Remark                 | Text        | Required for Flag              | Blank                                 | Shown with optional label for Confirm, required label for Flag. |
| Photos                 | Image group | Optional, conditional          | Empty                                 | Up to 2 with company photos enabled.                            |

<a id="form-fuel-review"></a>

### FUEL-REVIEW · Review reported driver fill

**Access** M A S · **Data entry / preference** · **Submit** Verify / Flag. Updates verification status. Flag accepts a remark. Owner sees read-only list.

**Entry pages** [/site-manager/fuel/fills](#page-site-manager-fuel-fills), [/accountant/fuel/fills](#page-accountant-fuel-fills), [/supervisor/fuel/fills](#page-supervisor-fuel-fills).

**Source** [driver-fills-panel.tsx](../web/src/features/fuel/components/driver-fills-panel.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

Verify is direct; Flag opens one editable remark on pending fill. Same route.

| Label  | Control | Requirement       | Initial value or placeholder | Options, conditions and validation                             |
| ------ | ------- | ----------------- | ---------------------------- | -------------------------------------------------------------- |
| Remark | Text    | Required for Flag | Blank                        | Fill issue description; row remains visible in review history. |

<a id="form-fuel-scope"></a>

### FUEL-SCOPE · Fuel site selector

**Access** O M A · **Search/filter** · **Submit** Live. Changes all stock views and the direct-entry vehicle choices.

**Entry pages** [/owner/fuel](#page-owner-fuel), [/owner/fuel/entry](#page-owner-fuel-entry), [/site-manager/fuel](#page-site-manager-fuel), [/site-manager/fuel/entry](#page-site-manager-fuel-entry), [/accountant/fuel](#page-accountant-fuel).

**Source** [landing.tsx](../web/src/features/fuel/screens/fuel-monitor/sections/landing.tsx), [index.tsx](../web/src/features/fuel/screens/fuel-monitor/index.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

One scope chooser where available. Site may collapse to fixed info for a single-site user.

| Label | Control | Requirement     | Initial value or placeholder | Options, conditions and validation                                                  |
| ----- | ------- | --------------- | ---------------------------- | ----------------------------------------------------------------------------------- |
| Site  | Picker  | Defaulted scope | First available site         | Backend-scoped live site list; updates rows, dropdown candidates and summary reads. |

<a id="form-fuel-purchase-filter"></a>

### FUEL-PURCHASE-FILTER · Purchases date range

**Access** O M A · **Search/filter** · **Submit** Live. Reloads purchases for selected time window.

**Entry pages** [/owner/fuel/purchases](#page-owner-fuel-purchases), [/site-manager/fuel/purchases](#page-site-manager-fuel-purchases), [/accountant/fuel/purchases](#page-accountant-fuel-purchases).

**Source** [purchases-subpage.tsx](../web/src/features/fuel/screens/fuel-monitor/sections/purchases-subpage.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

1 optional date range chooser.

| Label      | Control        | Requirement | Initial value or placeholder | Options, conditions and validation           |
| ---------- | -------------- | ----------- | ---------------------------- | -------------------------------------------- |
| Date range | Choice buttons | Optional    | Today                        | Today, Yesterday, Last 7 days, Last 30 days. |

<a id="form-fuel-issue-filter"></a>

### FUEL-ISSUE-FILTER · Issuances date range

**Access** O M A · **Search/filter** · **Submit** Live. Reloads issuances for selected time window.

**Entry pages** [/owner/fuel/issuances](#page-owner-fuel-issuances), [/site-manager/fuel/issuances](#page-site-manager-fuel-issuances), [/accountant/fuel/issuances](#page-accountant-fuel-issuances).

**Source** [issuances-subpage.tsx](../web/src/features/fuel/screens/fuel-monitor/sections/issuances-subpage.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

1 optional date range chooser.

| Label      | Control        | Requirement | Initial value or placeholder | Options, conditions and validation           |
| ---------- | -------------- | ----------- | ---------------------------- | -------------------------------------------- |
| Date range | Choice buttons | Optional    | Today                        | Today, Yesterday, Last 7 days, Last 30 days. |

<a id="form-fuel-vehicle-day"></a>

### FUEL-VEHICLE-DAY · Vehicle/day filters

**Access** O M A · **Search/filter** · **Submit** Live. Changes per-vehicle usage window.

**Entry pages** [/owner/fuel/vehicle-day](#page-owner-fuel-vehicle-day), [/site-manager/fuel/vehicle-day](#page-site-manager-fuel-vehicle-day), [/accountant/fuel/vehicle-day](#page-accountant-fuel-vehicle-day).

**Source** [vehicle-day-subpage.tsx](../web/src/features/fuel/screens/fuel-monitor/sections/vehicle-day-subpage.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

1 optional date range chooser.

| Label      | Control        | Requirement | Initial value or placeholder | Options, conditions and validation           |
| ---------- | -------------- | ----------- | ---------------------------- | -------------------------------------------- |
| Date range | Choice buttons | Optional    | Today                        | Today, Yesterday, Last 7 days, Last 30 days. |

<a id="form-fuel-analysis-filter"></a>

### FUEL-ANALYSIS-FILTER · Fuel analysis range

**Access** O M A · **Search/filter** · **Submit** Live. Changes fuel analysis period. This is inside Fuel.

**Entry pages** [/owner/fuel/analysis](#page-owner-fuel-analysis), [/site-manager/fuel/analysis](#page-site-manager-fuel-analysis), [/accountant/fuel/analysis](#page-accountant-fuel-analysis).

**Source** [analysis-subpage.tsx](../web/src/features/fuel/screens/fuel-monitor/sections/analysis-subpage.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

1 optional range chooser.

| Label      | Control        | Requirement | Initial value or placeholder | Options, conditions and validation       |
| ---------- | -------------- | ----------- | ---------------------------- | ---------------------------------------- |
| Date range | Choice buttons | Optional    | Last 30 days                 | Last 7 days, Last 30 days, Last 90 days. |

<a id="form-fuel-record-filter"></a>

### FUEL-RECORD-FILTER · Fuel stock records

**Access** S · **Search/filter** · **Submit** Live. Changes purchase/issuance record window.

**Entry pages** [/supervisor/fuel/records](#page-supervisor-fuel-records).

**Source** [records-page.tsx](../web/src/features/fuel/screens/supervisor-fuel/sections/records-page.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

One selectable period. Records contain both recent purchases and recent issuances where available.

| Label      | Control      | Requirement | Initial value or placeholder | Options, conditions and validation |
| ---------- | ------------ | ----------- | ---------------------------- | ---------------------------------- |
| Date range | Choice chips | Optional    | Today                        | Today, Yesterday, Last 7 days.     |

<a id="form-fleet-vehicle"></a>

### FLEET-VEHICLE · Add a vehicle

**Access** O M · **Data entry / preference** · **Submit** Add vehicle. Creates vehicle and refreshes list.

**Entry pages** [/owner/fleet/add-vehicle](#page-owner-fleet-add-vehicle), [/site-manager/fleet/add-vehicle](#page-site-manager-fleet-add-vehicle).

**Source** [create-vehicle-form.tsx](../web/src/features/fleet/screens/fleet/sections/create-vehicle-form.tsx), [vehicles.controller.ts](../backend/src/vehicles/vehicles.controller.ts), [vehicles.service.ts](../backend/src/vehicles/vehicles.service.ts).

4 required + 2 optional = 6 when site is editable; 3 required + 2 optional = 5 when assigned site is fixed. Existing type and a site are prerequisites.

| Label               | Control               | Requirement              | Initial value or placeholder | Options, conditions and validation                                                                       |
| ------------------- | --------------------- | ------------------------ | ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| Registration number | Text                  | Required                 | Blank                        | Trim and normalize; registration must be unique in applicable company scope.                             |
| Vehicle name        | Text                  | Optional                 | Blank                        | Display name.                                                                                            |
| Vehicle type        | Dropdown              | Required                 | Select type                  | Applicable /vehicle-types, labels include tracking mode.                                                 |
| Site                | Dropdown or read-only | Required when selectable | Select site / own site       | Owner active sites. Single assigned Site Manager site may be fixed.                                      |
| Driver              | Dropdown              | Optional                 | No driver                    | Accessible people with Driver skill. The create screen filters the roster by skill before presenting it. |
| Status              | Dropdown              | Required with default    | Idle                         | Active, Idle, Maintenance, Sold. New record status defaults to Idle.                                     |

Observed English control attributes

- **Vehicle type** (select). Fixed options Select type.
- **Site** (select). Fixed options Select site.
- **Driver (optional)** (select). Fixed options No driver assigned.
- **Status** (select). Fixed options Active, Idle, Maintenance, Sold.

<a id="form-fleet-type"></a>

### FLEET-TYPE · Add a vehicle type

**Access** O M · **Data entry / preference** · **Submit** Add type. Creates reusable type and refreshes list.

**Entry pages** [/owner/fleet/types](#page-owner-fleet-types), [/site-manager/fleet/types](#page-site-manager-fleet-types).

**Source** [create-vehicle-type-form.tsx](../web/src/features/fleet/screens/fleet/sections/create-vehicle-type-form.tsx), [vehicles.controller.ts](../backend/src/vehicles/vehicles.controller.ts), [vehicles.service.ts](../backend/src/vehicles/vehicles.service.ts).

2 required. Existing type list is read-only on this page.

| Label         | Control  | Requirement           | Initial value or placeholder | Options, conditions and validation                                               |
| ------------- | -------- | --------------------- | ---------------------------- | -------------------------------------------------------------------------------- |
| Type name     | Text     | Required              | Blank                        | Trimmed; backend uniqueness.                                                     |
| Tracking mode | Dropdown | Required with default | Kilometres                   | Kilometres, Hours and Both (km + hours), from the tracking enum KM, HOURS, BOTH. |

Observed English control attributes

- **Tracking mode** (select). Fixed options Kilometers, Hours, KM + Hours.

<a id="form-fleet-edit"></a>

### FLEET-EDIT · Edit vehicle

**Access** O M · **Data entry / preference** · **Submit** Save. Updates display name and returns to detail.

**Entry pages** [/owner/fleet/[id]](#page-owner-fleet-id), [/owner/fleet/add-vehicle](#page-owner-fleet-add-vehicle), [/owner/fleet/reminders](#page-owner-fleet-reminders), [/owner/fleet/types](#page-owner-fleet-types), [/owner/fleet/vehicle-change-requests](#page-owner-fleet-vehicle-change-requests), [/site-manager/fleet/[id]](#page-site-manager-fleet-id), [/site-manager/fleet/add-vehicle](#page-site-manager-fleet-add-vehicle), [/site-manager/fleet/my-requests](#page-site-manager-fleet-my-requests), [/site-manager/fleet/reminders](#page-site-manager-fleet-reminders), [/site-manager/fleet/types](#page-site-manager-fleet-types), [/site-manager/fleet/vehicle-change-requests](#page-site-manager-fleet-vehicle-change-requests).

**Source** [actions.tsx](../web/src/features/fleet/screens/vehicle-detail/sections/actions.tsx), [vehicles.controller.ts](../backend/src/vehicles/vehicles.controller.ts), [vehicles.service.ts](../backend/src/vehicles/vehicles.service.ts).

1 optional editable value. Registration, type, site and status displayed in detail. Lifecycle/assignment actions have separate controls.

| Label        | Control | Requirement | Initial value or placeholder | Options, conditions and validation                  |
| ------------ | ------- | ----------- | ---------------------------- | --------------------------------------------------- |
| Vehicle name | Text    | Optional    | Existing name                | Trimmed, blank clears display name where supported. |

<a id="form-fleet-allot"></a>

### FLEET-ALLOT · Assign or change driver

**Access** O M S · **Data entry / preference** · **Submit** Assign / Allot. Sets selected driver on vehicle and refreshes assignment. Supervisor restricted to crew drivers.

**Entry pages** [/owner/fleet/[id]](#page-owner-fleet-id), [/owner/fleet/add-vehicle](#page-owner-fleet-add-vehicle), [/owner/fleet/reminders](#page-owner-fleet-reminders), [/owner/fleet/types](#page-owner-fleet-types), [/owner/fleet/vehicle-change-requests](#page-owner-fleet-vehicle-change-requests), [/site-manager/fleet/[id]](#page-site-manager-fleet-id), [/site-manager/fleet/add-vehicle](#page-site-manager-fleet-add-vehicle), [/site-manager/fleet/my-requests](#page-site-manager-fleet-my-requests), [/site-manager/fleet/reminders](#page-site-manager-fleet-reminders), [/site-manager/fleet/types](#page-site-manager-fleet-types), [/site-manager/fleet/vehicle-change-requests](#page-site-manager-fleet-vehicle-change-requests), [/supervisor/fleet](#page-supervisor-fleet).

**Source** [driver.tsx](../web/src/features/fleet/screens/vehicle-detail/sections/driver.tsx), [index.tsx](../web/src/features/fleet/screens/supervisor-fleet/index.tsx), [vehicles.controller.ts](../backend/src/vehicles/vehicles.controller.ts), [vehicles.service.ts](../backend/src/vehicles/vehicles.service.ts).

1 required. Vehicle fixed from surrounding row/detail. Unassign/release is separate zero-input action where offered.

| Label                                    | Control  | Requirement | Initial value or placeholder | Options, conditions and validation                                                                             |
| ---------------------------------------- | -------- | ----------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Assign driver / Change driver / Allot to | Dropdown | Required    | Select driver                | Eligible site or crew drivers. Current assignment read-only and display may include driver's assigned vehicle. |

<a id="form-fleet-doc"></a>

### FLEET-DOC · Add vehicle document

**Access** O M · **Data entry / preference** · **Submit** Save document. Uploads photo when supplied and appends document; expiry can create a reminder.

**Entry pages** [/owner/fleet/[id]](#page-owner-fleet-id), [/owner/fleet/add-vehicle](#page-owner-fleet-add-vehicle), [/owner/fleet/reminders](#page-owner-fleet-reminders), [/owner/fleet/types](#page-owner-fleet-types), [/owner/fleet/vehicle-change-requests](#page-owner-fleet-vehicle-change-requests), [/site-manager/fleet/[id]](#page-site-manager-fleet-id), [/site-manager/fleet/add-vehicle](#page-site-manager-fleet-add-vehicle), [/site-manager/fleet/my-requests](#page-site-manager-fleet-my-requests), [/site-manager/fleet/reminders](#page-site-manager-fleet-reminders), [/site-manager/fleet/types](#page-site-manager-fleet-types), [/site-manager/fleet/vehicle-change-requests](#page-site-manager-fleet-vehicle-change-requests).

**Source** [documents.tsx](../web/src/features/fleet/screens/vehicle-detail/sections/documents.tsx), [vehicle-docs.controller.ts](../backend/src/vehicle-docs/vehicle-docs.controller.ts), [vehicle-docs.service.ts](../backend/src/vehicle-docs/vehicle-docs.service.ts).

2 required + 3 optional = 5. Form toggled inside Documents, same URL. Attachment counts when control shown. Row delete is direct/confirmation where offered.

| Label                  | Control     | Requirement           | Initial value or placeholder | Options, conditions and validation                                                                 |
| ---------------------- | ----------- | --------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------- |
| Title                  | Text        | Required              | Blank                        | Trimmed.                                                                                           |
| Type                   | Dropdown    | Required with default | RC                           | Choices are enum-labelled document kinds, including RC, Insurance, PUC, Fitness, Permit and Other. |
| Expiry date (optional) | Native date | Optional              | Blank                        | ISO date only. Can generate expiry reminder.                                                       |
| Note (optional)        | Textarea    | Optional              | Blank                        | Trimmed.                                                                                           |
| Photo / file           | Image       | Optional              | Empty                        | Single image, upload associated with Vehicle document.                                             |

Observed English control attributes

- **Type** (select). Fixed options RC, Insurance, PUC, Fitness, Permit, Other.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- reminder at [/owner/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457](https://techbuilder.pooniya.com/owner/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457) → Assign a driver to this vehicle, What was done?, Title, Type, Expiry date (optional), Note (optional), Label, Type, Due date, Repeats, Remind days before.
- adddoc at [/site-manager/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457](https://techbuilder.pooniya.com/site-manager/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457) → Assign a driver to this vehicle, What was done?, Title, Type, Expiry date (optional), Note (optional).

<a id="form-fleet-reminder"></a>

### FLEET-REMINDER · Add reminder

**Access** O M · **Data entry / preference** · **Submit** Save reminder. Appends reminder and refreshes the list; Active is a direct row switch.

**Entry pages** [/owner/fleet/[id]](#page-owner-fleet-id), [/owner/fleet/add-vehicle](#page-owner-fleet-add-vehicle), [/owner/fleet/reminders](#page-owner-fleet-reminders), [/owner/fleet/types](#page-owner-fleet-types), [/owner/fleet/vehicle-change-requests](#page-owner-fleet-vehicle-change-requests), [/site-manager/fleet/[id]](#page-site-manager-fleet-id), [/site-manager/fleet/add-vehicle](#page-site-manager-fleet-add-vehicle), [/site-manager/fleet/my-requests](#page-site-manager-fleet-my-requests), [/site-manager/fleet/reminders](#page-site-manager-fleet-reminders), [/site-manager/fleet/types](#page-site-manager-fleet-types), [/site-manager/fleet/vehicle-change-requests](#page-site-manager-fleet-vehicle-change-requests).

**Source** [reminders.tsx](../web/src/features/fleet/screens/vehicle-detail/sections/reminders.tsx), [vehicle-docs.controller.ts](../backend/src/vehicle-docs/vehicle-docs.controller.ts), [vehicle-docs.service.ts](../backend/src/vehicle-docs/vehicle-docs.service.ts).

5 inputs. Label and due date required plus 3 fields with defaults. Row Active is an immediate Boolean control; Mark done / Delete are zero-field operations where offered.

| Label              | Control     | Requirement           | Initial value or placeholder | Options, conditions and validation                                                                    |
| ------------------ | ----------- | --------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------- |
| Label              | Text        | Required              | Blank                        | Trimmed.                                                                                              |
| Type               | Dropdown    | Required with default | Custom                       | Expiry, EMI, Custom.                                                                                  |
| Due date           | Native date | Required              | Blank                        | Date-only.                                                                                            |
| Repeats            | Dropdown    | Required with default | One time                     | Once, Monthly, Yearly.                                                                                |
| Remind days before | Integer     | Required with default | 7                            | Integer 0–365 on the control; the current submit handler falls back to 7 when the input coerces to 0. |

Observed English control attributes

- **Type** (select). Fixed options Expiry, EMI, Custom.
- **Repeats** (select). Fixed options Once, Monthly, Yearly.
- **Remind days before** (input). min 0. max 365.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- reminder at [/owner/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457](https://techbuilder.pooniya.com/owner/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457) → Assign a driver to this vehicle, What was done?, Title, Type, Expiry date (optional), Note (optional), Label, Type, Due date, Repeats, Remind days before.
- adddoc at [/site-manager/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457](https://techbuilder.pooniya.com/site-manager/fleet/01a137b1-faa3-7994-ae7e-00c4eb0f1457) → Assign a driver to this vehicle, What was done?, Title, Type, Expiry date (optional), Note (optional).

<a id="form-fleet-reminder-filter"></a>

### FLEET-REMINDER-FILTER · Reminder horizon

**Access** O M · **Search/filter** · **Submit** Live. Filters upcoming fleet reminders.

**Entry pages** [/owner/fleet/reminders](#page-owner-fleet-reminders), [/site-manager/fleet/reminders](#page-site-manager-fleet-reminders).

**Source** [index.tsx](../web/src/features/fleet/screens/fleet-reminders/index.tsx), [vehicles.controller.ts](../backend/src/vehicles/vehicles.controller.ts), [vehicles.service.ts](../backend/src/vehicles/vehicles.service.ts).

One optional horizon.

| Label | Control        | Requirement | Initial value or placeholder | Options, conditions and validation                              |
| ----- | -------------- | ----------- | ---------------------------- | --------------------------------------------------------------- |
| When  | Choice buttons | Optional    | Everything                   | Everything, Late only, Next 7 days, Next 30 days, Next 90 days. |

<a id="form-fleet-switch"></a>

### FLEET-SWITCH · New request

**Access** D M · **Data entry / preference** · **Submit** Send request. Creates a VEHICLE_SWITCH approval request. Driver variant selects target from available same-site vehicles using cards.

**Entry pages** [/site-manager/fleet/my-requests](#page-site-manager-fleet-my-requests), [/driver/vehicle](#page-driver-vehicle).

**Source** [index.tsx](../web/src/features/fleet/screens/vehicle-switch/index.tsx), [index.tsx](../web/src/features/approvals/screens/requests/index.tsx), [vehicles.controller.ts](../backend/src/vehicles/vehicles.controller.ts), [vehicles.service.ts](../backend/src/vehicles/vehicles.service.ts).

Site Manager: Vehicle and Reason required, Desired type optional. Driver: target vehicle chosen from same-site card; reason required and any exposed desired-type choice is optional. Type is pinned to Vehicle change when it is the only enabled request type.

| Label                           | Control                 | Requirement | Initial value or placeholder | Options, conditions and validation                                                                                                                                          |
| ------------------------------- | ----------------------- | ----------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vehicle                         | Dropdown or card picker | Required    | Blank                        | Scoped fleet vehicles; Driver's target from available vehicle cards. Same-site direct switch can be a separate zero-field action. Needs approval links to #request-vehicle. |
| Desired vehicle type (optional) | Dropdown                | Optional    | None                         | Visible vehicle types from catalog.                                                                                                                                         |
| Reason                          | Textarea                | Required    | Blank                        | Trimmed reason required; vehicle scope/type validated server-side.                                                                                                          |

Observed English control attributes

- **Vehicle** (select). Fixed options Select vehicle.
- **Wanted vehicle type (optional)** (select). Fixed options — none —.
- **Reason** (textarea). Placeholder “Why is this needed?”.

<a id="form-fleet-decide"></a>

### FLEET-DECIDE · Vehicle change decision

**Access** S · **Data entry / preference** · **Submit** Approve / Reject. Decides request; approval updates vehicle assignment.

**Entry pages** [/supervisor/approvals](#page-supervisor-approvals).

**Source** [vehicle-change-requests.tsx](../web/src/features/fleet/components/vehicle-change-requests.tsx), [decide-panel.tsx](../web/src/features/approvals/screens/approvals/sections/decide-panel.tsx), [vehicles.controller.ts](../backend/src/vehicles/vehicles.controller.ts), [vehicles.service.ts](../backend/src/vehicles/vehicles.service.ts).

Supervisor Approvals → pending vehicle request row can show comment and decision. Owner/Site Manager Fleet queue has direct Approve and Reject, 0 editable inputs.

| Label              | Control  | Requirement             | Initial value or placeholder | Options, conditions and validation                     |
| ------------------ | -------- | ----------------------- | ---------------------------- | ------------------------------------------------------ |
| Comment (optional) | Textarea | Optional, where offered | Blank                        | Decision only for pending requests in permitted scope. |

<a id="form-fleet-damage"></a>

### FLEET-DAMAGE · Report damage

**Access** D M S · **Data entry / preference** · **Submit** Report damage. Creates issue for assigned/selected vehicle; recent issues refresh.

**Entry pages** [/site-manager/progress/damage](#page-site-manager-progress-damage), [/supervisor/progress/damage](#page-supervisor-progress-damage), [/driver/damage](#page-driver-damage).

**Source** [index.tsx](../web/src/features/fleet/screens/driver-damage/index.tsx), [index.tsx](../web/src/features/fleet/screens/damage-report/index.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

Driver 2 required + up to 1 optional image group. M/S add one required vehicle input if more than one eligible vehicle; singleton vehicle is fixed. Today's date and reporter resolved automatically.

| Label       | Control                | Requirement            | Initial value or placeholder | Options, conditions and validation                      |
| ----------- | ---------------------- | ---------------------- | ---------------------------- | ------------------------------------------------------- |
| Vehicle     | Dropdown or fixed text | Required if selectable | Blank/eligible singleton     | Driver uses current vehicle. M/S scoped assigned fleet. |
| Severity    | Dropdown               | Required with default  | Small                        | Small, Medium, Big.                                     |
| Description | Textarea               | Required               | Blank                        | Trimmed. Empty prompts required error.                  |
| Photos      | Image group            | Optional, conditional  | Empty                        | Up to 4 if enabled.                                     |

<a id="form-fleet-resolve"></a>

### FLEET-RESOLVE · Resolve damage

**Access** O M · **Data entry / preference** · **Submit** Mark resolved. Marks an open issue resolved and records resolution note.

**Entry pages** [/owner/fleet/[id]](#page-owner-fleet-id), [/owner/fleet/add-vehicle](#page-owner-fleet-add-vehicle), [/owner/fleet/reminders](#page-owner-fleet-reminders), [/owner/fleet/types](#page-owner-fleet-types), [/owner/fleet/vehicle-change-requests](#page-owner-fleet-vehicle-change-requests), [/site-manager/fleet/[id]](#page-site-manager-fleet-id), [/site-manager/fleet/add-vehicle](#page-site-manager-fleet-add-vehicle), [/site-manager/fleet/my-requests](#page-site-manager-fleet-my-requests), [/site-manager/fleet/reminders](#page-site-manager-fleet-reminders), [/site-manager/fleet/types](#page-site-manager-fleet-types), [/site-manager/fleet/vehicle-change-requests](#page-site-manager-fleet-vehicle-change-requests).

**Source** [damage.tsx](../web/src/features/fleet/screens/vehicle-detail/sections/damage.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

1 required textarea. Opens on an eligible open issue. Owner/Site Manager see the issue and vehicle as read-only context.

| Label          | Control  | Requirement | Initial value or placeholder | Options, conditions and validation                                           |
| -------------- | -------- | ----------- | ---------------------------- | ---------------------------------------------------------------------------- |
| What was done? | Textarea | Required    | Blank                        | “Describe what was repaired.” Only open issues within scope can be resolved. |

<a id="form-fleet-close"></a>

### FLEET-CLOSE · Close issue

**Access** D M S O · **Data entry / preference** · **Submit** Close. Marks eligible issue closed; refreshes timeline.

**Entry pages** [/owner/fleet/[id]](#page-owner-fleet-id), [/owner/fleet/add-vehicle](#page-owner-fleet-add-vehicle), [/owner/fleet/reminders](#page-owner-fleet-reminders), [/owner/fleet/types](#page-owner-fleet-types), [/owner/fleet/vehicle-change-requests](#page-owner-fleet-vehicle-change-requests), [/site-manager/fleet/[id]](#page-site-manager-fleet-id), [/site-manager/fleet/add-vehicle](#page-site-manager-fleet-add-vehicle), [/site-manager/fleet/my-requests](#page-site-manager-fleet-my-requests), [/site-manager/fleet/reminders](#page-site-manager-fleet-reminders), [/site-manager/fleet/types](#page-site-manager-fleet-types), [/site-manager/fleet/vehicle-change-requests](#page-site-manager-fleet-vehicle-change-requests), [/site-manager/progress/damage](#page-site-manager-progress-damage), [/supervisor/progress/damage](#page-supervisor-progress-damage), [/driver/damage](#page-driver-damage).

**Source** [close-issue-inline.tsx](../web/src/features/fleet/components/close-issue-inline.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

1 optional editable entry where eligible. Resolved damage → Close issue.

| Label        | Control  | Requirement | Initial value or placeholder | Options, conditions and validation                                                                 |
| ------------ | -------- | ----------- | ---------------------------- | -------------------------------------------------------------------------------------------------- |
| Closing note | Textarea | Optional    | Blank                        | Max 2,000 chars. Creator acknowledges closure, issue retains RESOLVED state with closure metadata. |

<a id="form-people-add"></a>

### PEOPLE-ADD · Add member

**Access** O M S · **Data entry / preference** · **Submit** Add member. Creates person and/or login, refreshes People. Issued credentials appear if a login was created.

**Entry pages** [/owner/people/add-member](#page-owner-people-add-member), [/site-manager/people/add-member](#page-site-manager-people-add-member), [/supervisor/people/add-member](#page-supervisor-people-add-member).

**Source** [fields-main.tsx](../web/src/features/people/screens/people/sections/add-member-form/fields-main.tsx), [fields-additional.tsx](../web/src/features/people/screens/people/sections/add-member-form/fields-additional.tsx), [users.controller.ts](../backend/src/users/users.controller.ts), [users.service.ts](../backend/src/users/users.service.ts).

Initial login-only role: O 4 required + 3 optional = 7; M 3 required + 3 optional = 6. Guardian name, Guardian mobile and Remark remain visible and optional across role selections. O required Site; M/S derive scope.

Worker/Driver branch: O 4 required + 4 optional = 8, M 3 required + 4 optional = 7 (includes Create app login too?). Turning it on adds Khata enabled. S 3 required + 3 optional = 6 with login and crew determined by session; without crew the form can be blocked.

Additional settings adds O 5 optional on login-only and 8 on Worker/Driver; M 4 on login-only and 6 on Worker/Driver; S 3 on person roles (Skill, Email, Reference). Pay period and Salary / wage become required together if either is populated. Crew selection can move the Owner Site selection when the all-sites control is on.

Created login and temporary password are derived. The success panel shows them for handover and can separately warn that salary or crew setup failed after member creation.

| Label                           | Control                 | Requirement           | Initial value or placeholder                | Options, conditions and validation                                                                                                    |
| ------------------------------- | ----------------------- | --------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Role                            | Dropdown or fixed label | Required              | Default permitted role                      | O: Site Manager, Supervisor, Driver, Worker, Accountant, in that order. M: Supervisor, Driver, Worker, Accountant. S: Worker, Driver. |
| Site                            | Dropdown or read-only   | Conditional           | Current assigned site / selected Owner site | Active scoped sites. Site selection constrains crew/supervisor choices. Some roles can have org scope.                                |
| Name                            | Text                    | Required              | Blank                                       | Name label becomes person name for Worker/Driver roles. Trimmed.                                                                      |
| Mobile number                   | Telephone               | Required              | Blank                                       | A valid 10-digit phone is required for all modes, including person-only. Login preview derives orgCode-mobile.                        |
| Guardian name                   | Text                    | Optional              | Blank                                       | Shown across role choices. Trim before submit.                                                                                        |
| Guardian mobile                 | Telephone               | Optional              | Blank                                       | Shown across role choices. If supplied, must be a valid phone.                                                                        |
| Remark                          | Text                    | Optional              | Blank                                       | Shown across role choices. Maximum 200 characters after trim.                                                                         |
| Create login                    | Checkbox                | Optional, conditional | Role default                                | Turns account creation on/off for Worker/Driver. Other login-only roles inherit login creation.                                       |
| Khata enabled                   | Checkbox                | Optional, conditional | Role default                                | Worker/Driver login setting, affects navigation and work-cash eligibility.                                                            |
| Pay period                      | Dropdown                | Optional, conditional | Placeholder                                 | Additional settings; enum period options. Paired with Pay when set.                                                                   |
| Pay / Salary                    | Decimal                 | Optional, conditional | Blank                                       | Positive amount when entering a pay schedule, paise conversion.                                                                       |
| Only Owner can see pay          | Checkbox                | Optional, conditional | Off                                         | Pay visibility restriction.                                                                                                           |
| Supervisor                      | Dropdown                | Optional, conditional | None                                        | Crew + supervisor candidates from selected site.                                                                                      |
| Show supervisors from all sites | Checkbox                | Optional, conditional | Off                                         | Owner expands scope where offered.                                                                                                    |
| Skill                           | Dropdown                | Optional, conditional | None                                        | Person skills, including skilled/unskilled/semi-skilled choices.                                                                      |
| Email                           | Email                   | Optional, conditional | Blank                                       | Address validation when supplied.                                                                                                     |
| Reference                       | Text                    | Optional, conditional | Blank                                       | Maximum 200 characters after trim.                                                                                                    |

Observed English control attributes

- **Role** (select). Fixed options Supervisor, Driver, Worker, Accountant.
- **Site** (select). Fixed options Select site.
- **Pay period (optional)** (select). Fixed options Select period, Per day, Per month, Per year.
- **Salary / wage ₹ (optional)** (input). min 0. step 0.01.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- more at [/owner/people/add-member](https://techbuilder.pooniya.com/owner/people/add-member) → Role / * / required, Site / * / required, Name / * / required, Mobile number / * / required, Guardian name (optional), Guardian mobile (optional), Remark (optional), Pay period (optional), Salary / wage ₹ (optional), Only I (the owner) may see this pay, Only I (the owner) may see this pay, Email address (optional), Reference (optional).
- more at [/site-manager/people/add-member](https://techbuilder.pooniya.com/site-manager/people/add-member) → Role / * / required, Name / * / required, Mobile number / * / required, Guardian name (optional), Guardian mobile (optional), Remark (optional), Pay period (optional), Salary / wage ₹ (optional), Email address (optional), Reference (optional).

<a id="form-people-login-edit"></a>

### PEOPLE-LOGIN-EDIT · Edit login

**Access** O M S · **Data entry / preference** · **Submit** Save. Updates visible login fields and linked information governed by backend.

**Entry pages** [/owner/people/logins](#page-owner-people-logins), [/site-manager/people/logins](#page-site-manager-people-logins), [/supervisor/people/logins](#page-supervisor-people-logins).

**Source** [user-list.tsx](../web/src/features/people/screens/people/sections/user-list.tsx), [users.controller.ts](../backend/src/users/users.controller.ts), [users.service.ts](../backend/src/users/users.service.ts).

1 required (Name), 1 optional (Phone) in the row Edit, plus Khata toggle where supported. Reset password is a separate generated-credential action.

| Label            | Control   | Requirement | Initial value or placeholder | Options, conditions and validation                                |
| ---------------- | --------- | ----------- | ---------------------------- | ----------------------------------------------------------------- |
| Name             | Text      | Required    | Existing                     | Trimmed.                                                          |
| Phone (optional) | Telephone | Optional    | Existing                     | Updates login identifier where changed; duplicate login rejected. |
| Khata enabled    | Checkbox  | Conditional | Existing                     | Worker/Driver only if permitted. Role/site read-only.             |

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- edit at [/owner/people/logins](https://techbuilder.pooniya.com/owner/people/logins) → Name, Phone (optional).

<a id="form-people-id-edit"></a>

### PEOPLE-ID-EDIT · Edit ID card

**Access** O M S · **Data entry / preference** · **Submit** Save. Updates person and guardian information, refreshes ID card.

**Entry pages** [/owner/people/[id]](#page-owner-people-id), [/owner/people/add-member](#page-owner-people-add-member), [/owner/people/labour-master](#page-owner-people-labour-master), [/owner/people/logins](#page-owner-people-logins), [/site-manager/people/[id]](#page-site-manager-people-id), [/site-manager/people/add-crew](#page-site-manager-people-add-crew), [/site-manager/people/add-member](#page-site-manager-people-add-member), [/site-manager/people/crews](#page-site-manager-people-crews), [/site-manager/people/labour-master](#page-site-manager-people-labour-master), [/site-manager/people/logins](#page-site-manager-people-logins), [/supervisor/people/add-member](#page-supervisor-people-add-member), [/supervisor/people/labour-master](#page-supervisor-people-labour-master), [/supervisor/people/logins](#page-supervisor-people-logins).

**Source** [id-card-section.tsx](../web/src/features/people/screens/people/sections/id-card-section.tsx), [id-card.tsx](../web/src/features/people/screens/person-detail/sections/id-card.tsx), [people.controller.ts](../backend/src/people/people.controller.ts), [people.service.ts](../backend/src/people/people.service.ts).

Labour Master edit up to 4 editable fields; person's dedicated detail can expose 3 without Name. Existing values prefill. Update scope enforced by backend.

| Label           | Control   | Requirement                    | Initial value or placeholder | Options, conditions and validation          |
| --------------- | --------- | ------------------------------ | ---------------------------- | ------------------------------------------- |
| Name            | Text      | Required in Labour Master mode | Existing                     | Trimmed. Detail mode keeps name as heading. |
| Mobile          | Telephone | Optional                       | Existing                     | Indian mobile validation where supplied.    |
| Guardian name   | Text      | Optional, conditional          | Existing                     | Person detail data.                         |
| Guardian mobile | Telephone | Optional, conditional          | Existing                     | Validated and normalized if entered.        |

<a id="form-people-pay"></a>

### PEOPLE-PAY · Pay setup

**Access** O M · **Data entry / preference** · **Submit** Save pay. Writes wage rate and effective date; refreshes pay summary and rate history.

**Entry pages** [/owner/people/[id]](#page-owner-people-id), [/owner/people/add-member](#page-owner-people-add-member), [/owner/people/labour-master](#page-owner-people-labour-master), [/owner/people/logins](#page-owner-people-logins), [/site-manager/people/[id]](#page-site-manager-people-id), [/site-manager/people/add-crew](#page-site-manager-people-add-crew), [/site-manager/people/add-member](#page-site-manager-people-add-member), [/site-manager/people/crews](#page-site-manager-people-crews), [/site-manager/people/labour-master](#page-site-manager-people-labour-master), [/site-manager/people/logins](#page-site-manager-people-logins).

**Source** [pay.tsx](../web/src/features/people/screens/person-detail/sections/pay.tsx), [people.controller.ts](../backend/src/people/people.controller.ts), [people.service.ts](../backend/src/people/people.service.ts).

O has 3 required + 2 optional = 5. M has 3 required + 1 optional = 4. The form writes a new effective salary record, with a person or user fixed by the page. Current pay and earlier records are read-only.

| Label                  | Control     | Requirement          | Initial value or placeholder | Options, conditions and validation         |
| ---------------------- | ----------- | -------------------- | ---------------------------- | ------------------------------------------ |
| Amount (₹)             | Decimal     | Required             | Existing or blank            | Finite positive paise value; step 0.01.    |
| Pay period             | Dropdown    | Required             | Existing or default          | Daily, Monthly, Yearly.                    |
| Effective from         | Native date | Required             | Business today / existing    | Date-only.                                 |
| Note                   | Text        | Optional             | Blank or existing            | Trimmed.                                   |
| Only Owner can see pay | Checkbox    | Owner only, optional | Existing                     | Owner visibility flag where write allowed. |

<a id="form-people-crew"></a>

### PEOPLE-CREW · Add crew

**Access** M · **Data entry / preference** · **Submit** Create crew. Creates crew, optionally assigning members selected from eligible people.

**Entry pages** [/site-manager/people/add-crew](#page-site-manager-people-add-crew).

**Source** [new-crew-form.tsx](../web/src/features/people/components/crews-section/sections/new-crew-form.tsx), [member-checklist.tsx](../web/src/features/people/components/crews-section/sections/member-checklist.tsx), [crews.controller.ts](../backend/src/crews/crews.controller.ts), [crews.service.ts](../backend/src/crews/crews.service.ts).

2 core inputs plus N optional candidate checkboxes. N is eligible site people count, no fixed per-row maximum in this control. Active site is fixed for Site Manager.

| Label      | Control       | Requirement | Initial value or placeholder | Options, conditions and validation                                                            |
| ---------- | ------------- | ----------- | ---------------------------- | --------------------------------------------------------------------------------------------- |
| Crew name  | Text          | Required    | Blank                        | Trimmed.                                                                                      |
| Supervisor | Dropdown      | Required    | Pick a supervisor            | Site-scoped active Supervisors, name + username.                                              |
| Members    | Checkbox list | Optional    | None preselected             | One checkbox for each visible person, name plus skill. Site eligibility enforced server-side. |

<a id="form-people-crew-detail"></a>

### PEOPLE-CREW-DETAIL · Edit crew details

**Access** M · **Data entry / preference** · **Submit** Save details. Updates crew name or supervisor and refreshes the list.

**Entry pages** [/site-manager/people/crews](#page-site-manager-people-crews).

**Source** [crew-detail.tsx](../web/src/features/people/components/crews-section/sections/crew-detail.tsx), [crews.controller.ts](../backend/src/crews/crews.controller.ts), [crews.service.ts](../backend/src/crews/crews.service.ts).

2 editable values. Opens when selecting crew row. Site is fixed.

| Label      | Control  | Requirement | Initial value or placeholder | Options, conditions and validation |
| ---------- | -------- | ----------- | ---------------------------- | ---------------------------------- |
| Name       | Text     | Required    | Current crew name            | Trimmed.                           |
| Supervisor | Dropdown | Optional    | Current supervisor           | Site supervisors; dash clears.     |

<a id="form-people-crew-members"></a>

### PEOPLE-CREW-MEMBERS · Edit crew members

**Access** M · **Data entry / preference** · **Submit** Save members. Replaces member list and refreshes crew.

**Entry pages** [/site-manager/people/crews](#page-site-manager-people-crews).

**Source** [crew-detail.tsx](../web/src/features/people/components/crews-section/sections/crew-detail.tsx), [member-checklist.tsx](../web/src/features/people/components/crews-section/sections/member-checklist.tsx), [crews.controller.ts](../backend/src/crews/crews.controller.ts), [crews.service.ts](../backend/src/crews/crews.service.ts).

N optional checkboxes, preselected for existing members. No inputs when no eligible person.

| Label   | Control       | Requirement | Initial value or placeholder | Options, conditions and validation                          |
| ------- | ------------- | ----------- | ---------------------------- | ----------------------------------------------------------- |
| Members | Checkbox list | Optional    | Existing membership          | One per eligible person. Save sends a full replacement set. |

<a id="form-mat-type"></a>

### MAT-TYPE · Add material

**Access** O M · **Data entry / preference** · **Submit** Add. Creates material type and loading/pickup policy.

**Entry pages** [/owner/materials/types](#page-owner-materials-types), [/site-manager/materials/types](#page-site-manager-materials-types).

**Source** [add-material.tsx](../web/src/features/materials/screens/materials/sections/add-material.tsx), [config-toggles.tsx](../web/src/features/materials/screens/materials/sections/config-toggles.tsx), [materials.controller.ts](../backend/src/materials/materials.controller.ts), [materials.service.ts](../backend/src/materials/materials.service.ts).

Name and Unit plus three Boolean policy switches; Owner adds editable Site and M fixed site. Default type settings populate all switches.

| Label            | Control           | Requirement            | Initial value or placeholder | Options, conditions and validation                           |
| ---------------- | ----------------- | ---------------------- | ---------------------------- | ------------------------------------------------------------ |
| Material name    | Text              | Required               | Blank                        | Trimmed, 1–120 by API. Duplicate name can conflict at scope. |
| Unit             | Dropdown          | Required               | BAG                          | BAG, KG, CFT, NOS, MT, LITRE.                                |
| Site             | Dropdown or fixed | Conditional            | Selected/default site        | Active sites or Global where permitted.                      |
| Supervisor logs  | Checkbox          | Optional configuration | Default true                 | Controls supervisor logging.                                 |
| Driver picks     | Checkbox          | Optional configuration | Default config               | Controls driver pickup policy.                               |
| Driver view only | Checkbox          | Optional configuration | Default config               | Controls read-only driver visibility policy.                 |

Observed English control attributes

- **Name** (input). Placeholder “e.g. Cement”.
- **Unit** (select). Fixed options BAG, KG, CFT, NOS, MT, LITRE.
- **Site** (select). Fixed options All sites (global).

<a id="form-mat-edit"></a>

### MAT-EDIT · Edit material

**Access** O M · **Data entry / preference** · **Submit** Save. Updates name and policy; unit and scope stay fixed.

**Entry pages** [/owner/materials/types](#page-owner-materials-types), [/site-manager/materials/types](#page-site-manager-materials-types).

**Source** [material-types-list.tsx](../web/src/features/materials/screens/materials/sections/material-types-list.tsx), [config-toggles.tsx](../web/src/features/materials/screens/materials/sections/config-toggles.tsx), [materials.controller.ts](../backend/src/materials/materials.controller.ts), [materials.service.ts](../backend/src/materials/materials.service.ts).

1 required + 3 optional Boolean controls. Unit/site remain read-only. Existing values prefill edit from row.

| Label            | Control  | Requirement | Initial value or placeholder | Options, conditions and validation |
| ---------------- | -------- | ----------- | ---------------------------- | ---------------------------------- |
| Material name    | Text     | Required    | Current name                 | Trimmed, 1–120 by API.             |
| Supervisor logs  | Checkbox | Optional    | Existing                     | Boolean.                           |
| Driver picks     | Checkbox | Optional    | Existing                     | Boolean.                           |
| Driver view only | Checkbox | Optional    | Existing                     | Boolean.                           |

<a id="form-mat-log"></a>

### MAT-LOG · Log material

**Access** O M S · **Data entry / preference** · **Submit** Save. Adds material movement/usage record and refreshes history.

**Entry pages** [/owner/materials/entry](#page-owner-materials-entry), [/owner/progress/material](#page-owner-progress-material), [/site-manager/materials/entry](#page-site-manager-materials-entry), [/site-manager/progress/material](#page-site-manager-progress-material), [/supervisor/progress/material](#page-supervisor-progress-material).

**Source** [index.tsx](../web/src/features/materials/screens/material-entry/index.tsx), [entry-form.tsx](../web/src/features/materials/screens/material-entry/sections/entry-form.tsx), [records.controller.ts](../backend/src/records/records.controller.ts), [records.service.ts](../backend/src/records/records.service.ts).

Fixed site initial state has 4 required controls (Date, Material, Entry type, Quantity). Own site or hub site is display context. Owner selectable Site adds 1 required defaulted control where shown. Selecting Other adds 1 required What is it? textarea. The textarea is hidden for other materials.

| Label       | Control             | Requirement                          | Initial value or placeholder | Options, conditions and validation                                               |
| ----------- | ------------------- | ------------------------------------ | ---------------------------- | -------------------------------------------------------------------------------- |
| Site        | Picker or read-only | Conditional                          | Selected/assigned site       | Fetches accessible site and global material options.                             |
| Date        | Dropdown            | Required                             | Kolkata today                | Owner/Site Manager previous 7 days, Supervisor previous 1.                       |
| Material    | Dropdown            | Required                             | Blank; Select material       | Active scoped types displayed with UOM; hides unavailable types per role policy. |
| Entry type  | Choice buttons      | Required with default                | IN (received)                | IN (received), Used / consumed.                                                  |
| Quantity    | Decimal             | Required                             | Blank                        | Step 0.01, finite positive; display unit comes from Material.                    |
| What is it? | Textarea            | Required for Other, hidden otherwise | Blank                        | Trimmed, API max 2,000.                                                          |

<a id="form-mat-history"></a>

### MAT-HISTORY · Material history filters

**Access** O M S · **Search/filter** · **Submit** Live. Changes visible date range or selected site where offered.

**Entry pages** [/owner/materials/entry](#page-owner-materials-entry), [/owner/materials/history](#page-owner-materials-history), [/owner/progress/material](#page-owner-progress-material), [/site-manager/materials/entry](#page-site-manager-materials-entry), [/site-manager/materials/history](#page-site-manager-materials-history), [/site-manager/progress/material](#page-site-manager-progress-material), [/supervisor/progress/material](#page-supervisor-progress-material).

**Source** [recent-entries.tsx](../web/src/features/materials/screens/material-entry/sections/recent-entries.tsx), [materials.controller.ts](../backend/src/materials/materials.controller.ts), [materials.service.ts](../backend/src/materials/materials.service.ts).

One optional range, on some pages site scope is taken from the outer picker. List rows and pagination are display actions.

| Label      | Control      | Requirement | Initial value or placeholder | Options, conditions and validation                                                                                      |
| ---------- | ------------ | ----------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Date range | Choice chips | Optional    | Default period               | Owner Today, Yesterday, Last 7 days, Last 30 days, Last 60 days. Other role choices follow the mounted history variant. |

<a id="form-site-create"></a>

### SITE-CREATE · Create site

**Access** O · **Data entry / preference** · **Submit** Create site. Creates site and shows success; sites list refreshes.

**Entry pages** [/owner/settings/create-site](#page-owner-settings-create-site).

**Source** [create-site-section.tsx](../web/src/features/sites/components/create-site-section.tsx), [sites.controller.ts](../backend/src/sites/sites.controller.ts), [sites.service.ts](../backend/src/sites/sites.service.ts).

2 required. Owner Settings → Create a new site. Site list below is read-only navigation.

| Label     | Control | Requirement | Initial value or placeholder | Options, conditions and validation                                                                   |
| --------- | ------- | ----------- | ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| Site name | Text    | Required    | Blank                        | Trimmed, must be nonempty.                                                                           |
| Site code | Text    | Required    | Blank                        | Site identifier validation and uniqueness. Current site selection elsewhere uses both name and code. |

<a id="form-site-edit"></a>

### SITE-EDIT · Edit site

**Access** O · **Data entry / preference** · **Submit** Save. Updates site attributes, invalidates details and closes edit.

**Entry pages** [/owner/sites/[id]](#page-owner-sites-id).

**Source** [site-actions.tsx](../web/src/features/sites/screens/site-detail/sections/site-actions.tsx), [sites.controller.ts](../backend/src/sites/sites.controller.ts), [sites.service.ts](../backend/src/sites/sites.service.ts).

3 required + 3 optional = 6. Prefilled site details from selected site, same URL. Archive/delete are confirmation actions.

| Label      | Control     | Requirement | Initial value or placeholder | Options, conditions and validation             |
| ---------- | ----------- | ----------- | ---------------------------- | ---------------------------------------------- |
| Site name  | Text        | Required    | Existing                     | Trimmed.                                       |
| Site code  | Text        | Required    | Existing                     | Unique; normalized/validated by sites service. |
| Status     | Dropdown    | Required    | Existing                     | Site status enum labels.                       |
| Budget     | Decimal     | Optional    | Existing or blank            | Nonnegative, step 0.01, stored as paise.       |
| Start date | Native date | Optional    | Existing or blank            | ISO date.                                      |
| End date   | Native date | Optional    | Existing or blank            | ISO date, date ordering applies.               |

Observed English control attributes

- **Status** (select). Fixed options Active, Paused, Closed.
- **Budget (₹, optional)** (input). min 0. step 0.01.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- edit at [/owner/sites/01a02a62-0b29-73bb-b670-5c32e13089be](https://techbuilder.pooniya.com/owner/sites/01a02a62-0b29-73bb-b670-5c32e13089be) → Site name, Site code, Status, Budget (₹, optional), Start date (optional), Expected end date (optional).

<a id="form-set-brand"></a>

### SET-BRAND · Company name

**Access** O · **Data entry / preference** · **Submit** Save. Changes organisation display name and refreshes branding.

**Entry pages** [/owner/settings](#page-owner-settings).

**Source** [brand-form.tsx](../web/src/features/settings/screens/owner-settings/sections/brand-form.tsx), [orgs.controller.ts](../backend/src/orgs/orgs.controller.ts), [orgs.service.ts](../backend/src/orgs/orgs.service.ts).

Company → Edit, one required control. Preview and Organisation ID are read-only.

| Label        | Control | Requirement | Initial value or placeholder | Options, conditions and validation                               |
| ------------ | ------- | ----------- | ---------------------------- | ---------------------------------------------------------------- |
| Company name | Text    | Required    | Current company name         | Trimmed, must be present. Changes company branding across shell. |

<a id="form-set-cutoff"></a>

### SET-CUTOFF · Day cutoff

**Access** O · **Data entry / preference** · **Submit** Save. Updates report completion cutoff.

**Entry pages** [/owner/settings](#page-owner-settings).

**Source** [completion-form.tsx](../web/src/features/settings/screens/owner-settings/sections/completion-form.tsx), [orgs.controller.ts](../backend/src/orgs/orgs.controller.ts), [orgs.service.ts](../backend/src/orgs/orgs.service.ts).

One required control. Cutoff affects day completeness and displays in local business timezone.

| Label      | Control | Requirement | Initial value or placeholder | Options, conditions and validation |
| ---------- | ------- | ----------- | ---------------------------- | ---------------------------------- |
| Day cutoff | Time    | Required    | Existing configuration       | Native time input, HH:mm.          |

<a id="form-set-org-expense"></a>

### SET-ORG-EXPENSE · Expense defaults

**Access** O · **Data entry / preference** · **Submit** Save. Updates organisation defaults used by site expense forms.

**Entry pages** [/owner/settings](#page-owner-settings).

**Source** [expense-defaults-form.tsx](../web/src/features/settings/screens/owner-settings/sections/expense-defaults-form.tsx), [orgs.controller.ts](../backend/src/orgs/orgs.controller.ts), [orgs.service.ts](../backend/src/orgs/orgs.service.ts).

4 editable, all must parse as nonnegative numeric values. Two monetary fields convert to integer paise. Two backdate fields are whole day counts.

| Label                             | Control | Requirement | Initial value or placeholder | Options, conditions and validation |
| --------------------------------- | ------- | ----------- | ---------------------------- | ---------------------------------- |
| Worker / driver request cap (₹)   | Decimal | Required    | Current default              | Nonnegative paise, step 0.01.      |
| Supervisor direct-entry limit (₹) | Decimal | Required    | Current default              | Nonnegative amount.                |
| Request backdating (days)         | Integer | Required    | Current default              | Whole nonnegative day count.       |
| Supervisor backdating (days)      | Integer | Required    | Current default              | Whole nonnegative day count.       |

Observed English control attributes

- **Worker / driver request cap (₹)** (input). min 0. step 0.01.
- **Supervisor per-entry limit (₹)** (input). min 0. step 0.01.
- **Worker / driver backdate window (days)** (input). min 0. step 1.
- **Supervisor backdate window (days)** (input). min 0. step 1.

<a id="form-set-limits"></a>

### SET-LIMITS · Expense limits

**Access** M · **Data entry / preference** · **Submit** Save settings. Updates site limits. Blank inputs inherit company values.

**Entry pages** [/site-manager/settings/limits](#page-site-manager-settings-limits).

**Source** [limits-section.tsx](../web/src/features/settings/screens/sm-settings/sections/limits-section.tsx), [sites.controller.ts](../backend/src/sites/sites.controller.ts), [sites.service.ts](../backend/src/sites/sites.service.ts).

2 editable overrides. Site Manager direct-entry threshold is company-owned and read-only on this page.

| Label                             | Control | Requirement | Initial value or placeholder          | Options, conditions and validation                    |
| --------------------------------- | ------- | ----------- | ------------------------------------- | ----------------------------------------------------- |
| Worker / driver request cap (₹)   | Decimal | Optional    | Override or company-value placeholder | Nonnegative, step 0.01, blank inherits company cap.   |
| Supervisor direct-entry limit (₹) | Decimal | Optional    | Override or company-value placeholder | Nonnegative, step 0.01, blank inherits company limit. |

Observed English control attributes

- **Worker / driver request cap (₹)** (input). Placeholder “2000”. min 0. step 0.01.
- **Supervisor per-entry limit (₹)** (input). Placeholder “25000”. min 0. step 0.01.

<a id="form-set-categories"></a>

### SET-CATEGORIES · Expense categories

**Access** M · **Data entry / preference** · **Submit** Save settings. Persists enabled categories and their English labels. Subcategory draft has its own add/remove actions and persists with categories.

**Entry pages** [/site-manager/settings/categories](#page-site-manager-settings-categories).

**Source** [categories-section.tsx](../web/src/features/settings/screens/sm-settings/sections/categories-section.tsx), [sites.controller.ts](../backend/src/sites/sites.controller.ts), [sites.service.ts](../backend/src/sites/sites.service.ts).

Android shows one enabled toggle and one required English label per base category. Six base categories give 12 editable controls. A new subcategory adds Parent category and English label, plus a read-only generated key. Existing subcategories each have one enabled toggle. Add commits into the draft list. Save settings sends the combined configuration.

| Label           | Control       | Requirement                  | Initial value or placeholder          | Options, conditions and validation                      |
| --------------- | ------------- | ---------------------------- | ------------------------------------- | ------------------------------------------------------- |
| Enabled         | Choice/toggle | Optional setting             | Current                               | One per baseline category.                              |
| English label   | Text          | Required                     | Current site label or company default | Save requires a non-empty label after trimming.         |
| Parent category | Dropdown      | Required for new subcategory | Current/default                       | Configured category list.                               |
| English label   | Text          | Required for new subcategory | Blank                                 | Generates read-only key; validates uniqueness and size. |

**Web contract compatibility.** The shared schema requires non-empty `labelEn` and `labelHi`. Keep `labelHi` out of Android forms and preserve its existing value when editing. For a new item, send the English label as the compatibility value when no legacy value exists. [Shared expense configuration schema](../shared/src/config.ts)

<a id="form-set-fields"></a>

### SET-FIELDS · Request-form fields

**Access** M · **Data entry / preference** · **Submit** Save settings. Persists the site expense-form field toggle.

**Entry pages** [/site-manager/settings/fields](#page-site-manager-settings-fields).

**Source** [fields-section.tsx](../web/src/features/settings/screens/sm-settings/sections/fields-section.tsx), [sites.controller.ts](../backend/src/sites/sites.controller.ts), [sites.service.ts](../backend/src/sites/sites.service.ts).

5 editable setting toggles, each prefilled, with no mandatory typed input. This screen edits Request-form fields.

| Label        | Control               | Requirement | Initial value or placeholder | Options, conditions and validation                                                     |
| ------------ | --------------------- | ----------- | ---------------------------- | -------------------------------------------------------------------------------------- |
| Bill photo   | Shown / Hidden button | Setting     | Current or inherited         | Used for single-photo allowance when extra photos are hidden.                          |
| Extra photos | Shown / Hidden button | Setting     | Current or inherited         | Allows the request photo group up to three images.                                     |
| Remark       | Shown / Hidden button | Setting     | Current or inherited         | Shows the Remark textarea.                                                             |
| Voice note   | Shown / Hidden button | Setting     | Current or inherited         | Stored configuration; no voice control is mounted in the current expense request form. |
| Vendor       | Shown / Hidden button | Setting     | Current or inherited         | Controls the payment source and eligible Shop picker.                                  |

<a id="form-set-form-config"></a>

### SET-FORM-CONFIG · Form configuration

**Access** M · **Data entry / preference** · **Submit** Save settings. Persists attachment visibility overrides for the selected form.

**Entry pages** [/site-manager/settings/forms/complaint](#page-site-manager-settings-forms-complaint), [/site-manager/settings/forms/damage](#page-site-manager-settings-forms-damage), [/site-manager/settings/forms/expense](#page-site-manager-settings-forms-expense), [/site-manager/settings/forms/expenseRequest](#page-site-manager-settings-forms-expenserequest), [/site-manager/settings/forms/fuel](#page-site-manager-settings-forms-fuel), [/site-manager/settings/forms/materialEntry](#page-site-manager-settings-forms-materialentry), [/site-manager/settings/forms/progress](#page-site-manager-settings-forms-progress), [/site-manager/settings/forms/vehicleSwitch](#page-site-manager-settings-forms-vehicleswitch).

**Source** [forms-config-section.tsx](../web/src/features/settings/screens/sm-settings/sections/forms-config-section.tsx), [sites.controller.ts](../backend/src/sites/sites.controller.ts), [sites.service.ts](../backend/src/sites/sites.service.ts).

2 controls per configured field, 0 required submissions. Current setting or Shown and Optional when unset. Detail routes enumerate below. Form rendering consumes only the configuration keys wired by its component and the company photo policy.

Each route edits the following controls per field. Expense (direct entry) 8 editable (Bill photo, Extra photos, Remark, Vendor); Expense request (worker/driver) 10 editable (Bill photo, Extra photos, Remark, Voice note, Vendor); Fuel 4 editable (Receipt photo, Odometer reading); Vehicle damage 4 editable (Photos, Note); Progress 2 editable (Photo); Material entry 4 editable (Photo, Remark); Complaint 2 editable (Photos); Vehicle switch 2 editable (Note).

| Label               | Control          | Requirement      | Initial value or placeholder | Options, conditions and validation |
| ------------------- | ---------------- | ---------------- | ---------------------------- | ---------------------------------- |
| Shown / Hidden      | Two-state button | Optional setting | Shown or existing            | Changes visible Boolean.           |
| Required / Optional | Two-state button | Optional setting | Optional or existing         | Changes required Boolean.          |

<a id="form-set-contact"></a>

### SET-CONTACT · Site contacts

**Access** M · **Data entry / preference** · **Submit** Save contacts. Replaces site contacts, reflected in Contact panel.

**Entry pages** [/site-manager/settings/contacts](#page-site-manager-settings-contacts).

**Source** [contacts-section.tsx](../web/src/features/settings/screens/sm-settings/sections/contacts-section.tsx), [sites.controller.ts](../backend/src/sites/sites.controller.ts), [sites.service.ts](../backend/src/sites/sites.service.ts).

N rows × 3 editable inputs, with a defaulted required Kind and required Label and Phone per row. Empty state has no row inputs. Add contact and Remove update the draft.

| Label | Control   | Requirement           | Initial value or placeholder | Options, conditions and validation                     |
| ----- | --------- | --------------------- | ---------------------------- | ------------------------------------------------------ |
| Kind  | Dropdown  | Required with default | Default/existing kind        | Police, Ambulance, Hospital, Fire, Site office, Other. |
| Label | Text      | Required              | Blank or existing            | Contact display name; enter a label.                   |
| Phone | Telephone | Required              | Blank or existing            | Valid phone required. “Enter a valid phone number.”    |

<a id="form-support-raise"></a>

### SUPPORT-RAISE · Raise a complaint

**Access** M A S D W · **Data entry / preference** · **Submit** Send complaint. Creates complaint, shows tracking ID and/or refreshes My complaints.

**Entry pages** [/site-manager/complaints](#page-site-manager-complaints), [/accountant/complaints](#page-accountant-complaints), [/supervisor/complaints](#page-supervisor-complaints), [/driver/complaints](#page-driver-complaints), [/worker/complaints](#page-worker-complaints).

**Source** [index.tsx](../web/src/features/complaints/screens/complaint/index.tsx), [raise-complaint-form.tsx](../web/src/features/complaints/screens/complaints-inbox/sections/raise-complaint-form.tsx), [complaints.controller.ts](../backend/src/complaints/complaints.controller.ts), [complaints.service.ts](../backend/src/complaints/complaints.service.ts).

A/S/D/W 2 required + 1 optional when photos enabled. M via My complaints has 1 required + 1 optional and fixed Owner target. Owner views/handles inbox. Resolve and delete/withdraw are zero-field actions, visible according to status and ownership.

| Label          | Control        | Requirement           | Initial value or placeholder | Options, conditions and validation                                                                  |
| -------------- | -------------- | --------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------- |
| Send to        | Choice buttons | Required with default | Site Manager                 | Site Manager, Owner only (private); Site Manager's own target is fixed Owner and selector hidden.   |
| What happened? | Textarea       | Required              | Blank                        | Trim, nonempty. Server scopes site/addressee, row gets sequential complaint number and OPEN status. |
| Photos         | Image group    | Optional, conditional | Empty                        | Up to 4 with photos enabled.                                                                        |

Observed English control attributes

- **What happened?** (textarea). Placeholder “Describe the problem…”.

**Browser branch evidence.** The following labels were read from editable DOM controls. Choice buttons, radio groups and attachment controls use the field counts above.

- mine at [/site-manager/complaints](https://techbuilder.pooniya.com/site-manager/complaints) → Find by number, What happened?.

<a id="form-support-search"></a>

### SUPPORT-SEARCH · Find by number

**Access** O M · **Search/filter** · **Submit** Find. Displays matching complaint scoped by role and current inbox tab; Clear restores list.

**Entry pages** [/owner/complaints](#page-owner-complaints), [/site-manager/complaints](#page-site-manager-complaints).

**Source** [search-header.tsx](../web/src/features/complaints/screens/complaints-inbox/sections/search-header.tsx), [complaints.controller.ts](../backend/src/complaints/complaints.controller.ts), [complaints.service.ts](../backend/src/complaints/complaints.service.ts).

1 optional criteria input; must be populated to search. The search and form in My complaints are independent.

| Label          | Control    | Requirement      | Initial value or placeholder                  | Options, conditions and validation                                            |
| -------------- | ---------- | ---------------- | --------------------------------------------- | ----------------------------------------------------------------------------- |
| Find by number | Digit text | Required to find | Blank; number shown in complaint confirmation | Uses the numbered complaint ID, scope remains inbox/tab. Find button submits. |

Observed English control attributes

- **Find by number** (input). Placeholder “#101”.

<a id="form-profile-guardian"></a>

### PROFILE-GUARDIAN · Guardian / emergency contact

**Access** All · **Data entry / preference** · **Submit** Save. Updates guardian details on linked person and refreshes Profile.

**Entry pages** [/owner/profile](#page-owner-profile), [/site-manager/profile](#page-site-manager-profile), [/accountant/profile](#page-accountant-profile), [/supervisor/profile](#page-supervisor-profile), [/driver/profile](#page-driver-profile), [/worker/profile](#page-worker-profile).

**Source** [index.tsx](../web/src/features/profile/screens/profile/index.tsx), [people.controller.ts](../backend/src/people/people.controller.ts), [people.service.ts](../backend/src/people/people.service.ts).

2 required, both blank. Offered only for eligible linked people with both guardian values empty. Once saved, profile shows values as read-only and directs the user to Site Manager/Owner for changes.

| Label           | Control   | Requirement | Initial value or placeholder | Options, conditions and validation |
| --------------- | --------- | ----------- | ---------------------------- | ---------------------------------- |
| Guardian name   | Text      | Required    | Current / blank              | Trim and require nonempty.         |
| Guardian mobile | Telephone | Required    | Current / blank              | Validate and normalize.            |

<a id="form-gallery-filter"></a>

### GALLERY-FILTER · Gallery filters

**Access** O M S · **Search/filter** · **Submit** Live. Changes site/date/source gallery criteria. Thumbnails open the viewer at the same URL.

**Entry pages** [/owner/gallery](#page-owner-gallery), [/site-manager/gallery](#page-site-manager-gallery), [/supervisor/gallery](#page-supervisor-gallery).

**Source** [gallery-view.tsx](../web/src/features/gallery/screens/gallery/sections/gallery-view.tsx).

Site where available, date range and source when rendered. Gallery is hidden or empty if media policies/data disallow viewing.

| Label      | Control      | Requirement           | Initial value or placeholder | Options, conditions and validation                        |
| ---------- | ------------ | --------------------- | ---------------------------- | --------------------------------------------------------- |
| Site       | Picker       | Optional, conditional | All sites                    | Owner accessible site options; SM and supervisor scoped.  |
| Date range | Choice chips | Optional              | Default window               | Gallery window chips.                                     |
| Source     | Choice chips | Optional              | Everything                   | Everything, Progress, Money & bills, Complaints & damage. |

<a id="form-fuel-flag-filter"></a>

### FUEL-FLAG-FILTER · Match flags date range

**Access** O M A · **Search/filter** · **Submit** Live. Changes flagged issuance window.

**Entry pages** [/owner/fuel/flags](#page-owner-fuel-flags), [/site-manager/fuel/flags](#page-site-manager-fuel-flags), [/accountant/fuel/flags](#page-accountant-fuel-flags).

**Source** [flags-subpage.tsx](../web/src/features/fuel/screens/fuel-monitor/sections/flags-subpage.tsx), [fuel-stock.controller.ts](../backend/src/fuel-stock/fuel-stock.controller.ts), [fuel-stock.service.ts](../backend/src/fuel-stock/fuel-stock.service.ts).

1 optional date range chooser.

| Label      | Control        | Requirement | Initial value or placeholder | Options, conditions and validation           |
| ---------- | -------------- | ----------- | ---------------------------- | -------------------------------------------- |
| Date range | Choice buttons | Optional    | Today                        | Today, Yesterday, Last 7 days, Last 30 days. |

<a id="form-fleet-vcr-filter"></a>

### FLEET-VCR-FILTER · Vehicle change status

**Access** O M · **Search/filter** · **Submit** Live. Filters requests by status and site where exposed.

**Entry pages** [/owner/fleet/vehicle-change-requests](#page-owner-fleet-vehicle-change-requests), [/site-manager/fleet/vehicle-change-requests](#page-site-manager-fleet-vehicle-change-requests).

**Source** [vehicle-change-requests.tsx](../web/src/features/fleet/components/vehicle-change-requests.tsx), [vehicles.controller.ts](../backend/src/vehicles/vehicles.controller.ts), [vehicles.service.ts](../backend/src/vehicles/vehicles.service.ts).

One status input plus an Owner site picker when available.

| Label  | Control        | Requirement           | Initial value or placeholder | Options, conditions and validation |
| ------ | -------------- | --------------------- | ---------------------------- | ---------------------------------- |
| Site   | Picker         | Optional, conditional | Default site/all             | Company sites for Owner.           |
| Status | Choice buttons | Optional              | Pending                      | Pending, Approved, Rejected, All.  |

<a id="form-people-login-filter"></a>

### PEOPLE-LOGIN-FILTER · Login site tabs

**Access** O · **Search/filter** · **Submit** Live. Filters people with logins by site or All.

**Entry pages** [/owner/people/logins](#page-owner-people-logins).

**Source** [user-list.tsx](../web/src/features/people/screens/people/sections/user-list.tsx), [people.controller.ts](../backend/src/people/people.controller.ts), [people.service.ts](../backend/src/people/people.service.ts).

One optional selection.

| Label | Control     | Requirement | Initial value or placeholder | Options, conditions and validation |
| ----- | ----------- | ----------- | ---------------------------- | ---------------------------------- |
| Site  | Choice tabs | Optional    | All                          | All plus accessible sites.         |

<a id="form-notif-filter"></a>

### NOTIF-FILTER · Notification filters

**Access** All · **Search/filter** · **Submit** Live. Filters All / Unread / Needs action. Mark all as read is a separate zero-field action.

**Entry pages** [/owner/notifications](#page-owner-notifications), [/site-manager/notifications](#page-site-manager-notifications), [/accountant/notifications](#page-accountant-notifications), [/supervisor/notifications](#page-supervisor-notifications), [/driver/notifications](#page-driver-notifications), [/worker/notifications](#page-worker-notifications).

**Source** [index.tsx](../web/src/features/notifications/screens/notifications/index.tsx).

One optional selection.

| Label  | Control      | Requirement | Initial value or placeholder | Options, conditions and validation                   |
| ------ | ------------ | ----------- | ---------------------------- | ---------------------------------------------------- |
| Status | Choice chips | Optional    | All                          | All, Unread, Needs action, with counts when present. |

<a id="form-site-record-filter"></a>

### SITE-RECORD-FILTER · Site record filters

**Access** O · **Search/filter** · **Submit** Live. Changes day window and record category where supplied.

**Entry pages** [/owner/sites/[id]](#page-owner-sites-id).

**Source** [index.tsx](../web/src/features/sites/screens/site-detail/index.tsx), [sites.controller.ts](../backend/src/sites/sites.controller.ts), [sites.service.ts](../backend/src/sites/sites.service.ts).

2 optional browsing controls, each defaulted. Both stay on the site detail URL.

| Label       | Control     | Requirement | Initial value or placeholder | Options, conditions and validation |
| ----------- | ----------- | ----------- | ---------------------------- | ---------------------------------- |
| Date window | Choice tabs | Optional    | 7 days                       | 7 days and 30 days.                |
| Records     | Choice tabs | Optional    | Expenses                     | Expenses, Progress, Fuel.          |

<a id="form-people-detail-filter"></a>

### PEOPLE-DETAIL-FILTER · Person date range

**Access** O M · **Search/filter** · **Submit** Live. Updates the person’s totals, money-with and day history.

**Entry pages** [/owner/people/[id]](#page-owner-people-id), [/owner/people/add-member](#page-owner-people-add-member), [/owner/people/labour-master](#page-owner-people-labour-master), [/owner/people/logins](#page-owner-people-logins), [/site-manager/people/[id]](#page-site-manager-people-id), [/site-manager/people/add-crew](#page-site-manager-people-add-crew), [/site-manager/people/add-member](#page-site-manager-people-add-member), [/site-manager/people/crews](#page-site-manager-people-crews), [/site-manager/people/labour-master](#page-site-manager-people-labour-master), [/site-manager/people/logins](#page-site-manager-people-logins).

**Source** [index.tsx](../web/src/features/people/screens/person-detail/index.tsx), [people.controller.ts](../backend/src/people/people.controller.ts), [people.service.ts](../backend/src/people/people.service.ts).

1 optional date-range group. Read-only totals and day drilldown are excluded from the editable count.

| Label      | Control        | Requirement | Initial value or placeholder | Options, conditions and validation                                                                         |
| ---------- | -------------- | ----------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Date range | Preset choices | Optional    | Today                        | Available date windows from DatePresets. The same selection scopes the person drill-down and linked lists. |

## Verification findings and remaining gaps

- Deployed browser sessions covered all six tenant role accounts. They opened both work-cash directions from My Khata and checked the URL change. The deployed Owner expense form exposed Cash and On credit at Vendor, while selecting Other changed the remark label and requirement. Driver, Worker and Supervisor expense request payment variants were also opened. The Driver self-report was switched between site stock, self-paid and vendor credit. These checks used existing demo records and did not submit business writes there.
- Browser inspection included the vendor detail route, vehicle detail with document and reminder inputs, People login edit, Add member additional settings, crew membership controls, Site Manager My complaints, verification flag, and a specific Form configuration route. A temporary local backend/database supplied the Platform Admin flow. Creating a company through the browser produced a credential handover.
- Production and checked-out-source observations differ from some comments and old deep links. The navigation only offers Fuel purchase, issuance and direct fill entry to its operation roles, but the deployed Accountant catch-all accepted hand-typed `/accountant/fuel/buy`, `/accountant/fuel/issue` and `/accountant/fuel/entry` and rendered controls. The checked-out renderer also lacks those branch-specific display checks, while server write scope narrows them. The index uses authorised, reachable operations. [Fuel routing](../web/src/features/fuel/screens/fuel-monitor/index.tsx) · [Fuel landing role gates](../web/src/features/fuel/screens/fuel-monitor/sections/landing.tsx) · [Fuel backend](../backend/src/fuel-stock/fuel-stock.controller.ts)
- The Accountant Approvals mount uses the Site Manager presentation branch in the current Khata source, including **Go to Fleet** on the deployed page. The Accountant role has no Fleet page. Verify and Vendors are still renderable at legacy standalone URLs for the Accountant, and the Site Manager also has standalone Expense and Vendors. [Khata mount](../web/src/features/khata/screens/khata-hub/index.tsx) · [Role navigation](../web/src/lib/nav.ts)
- Index rows tagged S, branches without browser examples, attachment workflows gated off in the deployed demo, state-dependent confirmation/success outcomes and dynamic links without a verified fixture are backed by the checked-out code. An authenticated response that fell back to a hub or stayed loading did not qualify as verified page content. End-of-day needs a current morning record; guard-dependent and completed-record branches require suitable fixture state. Company credential reset, support resolution, wage changes and destructive cancellation/deletion were not submitted on the deployment. The local password-change success and return to login were verified.
- Public signup is the company enquiry. Tenant login credentials come from the Platform Admin provisioning flow or a permitted People account creation. The public Delete account page gives a contact-based pathway. Public contact and outbound enquiry delivery were not submitted during the audit.

The index contains **231** distinct role-aware page rows including dynamic route patterns, with **229** deployed browser evidence rows, **2** local fixture rows, and **0** source rows. Its form links resolve to **80** unique IDs.
