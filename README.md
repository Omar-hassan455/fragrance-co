# 🧴 Fragrance Co.

A full-stack e-commerce web app for men's fragrances, built with **Node.js, Express and MySQL** and a hand-written HTML/CSS/JavaScript frontend.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat&logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## Features

- **Product catalog** of 20 designer fragrances with images and prices
- **Shopping cart** stored in MySQL: add, remove and clear items
- **Wishlist** that saves favourites to the database
- **Custom perfume builder**: pick a bottle size plus top, heart and base notes, and the price is calculated live
- About and contact pages

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript (`fetch` calls to a REST API) |
| Backend | Node.js, Express 5 |
| Database | MySQL via `mysql2` with parameterised queries |

## API

| Method | Endpoint | Action |
|---|---|---|
| GET / POST | `/api/cart` | List cart items / add an item |
| DELETE | `/api/cart/:id` | Remove one item |
| DELETE | `/api/cart/clear` | Empty the cart and custom perfumes |
| GET / POST | `/api/wishlist` | List / add wishlist items |
| DELETE | `/api/wishlist/:id` | Remove a wishlist item |
| GET / POST | `/api/custom` | List / save custom perfumes |
| DELETE | `/api/custom/:id` | Remove a custom perfume |

## Run it locally

1. Install [Node.js](https://nodejs.org) and MySQL.
2. Create the database and tables:
   ```bash
   mysql -u root -p < schema.sql
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Set your database login as environment variables (see `.env.example`), for example in PowerShell:
   ```powershell
   $env:DB_PASSWORD="your_mysql_password"
   npm start
   ```
5. Open http://localhost:3000

## Project structure

```text
fragrance-co/
├── app.js            # Express server and REST API
├── schema.sql        # MySQL database and tables
├── .env.example      # database settings template
├── package.json
└── public/
    ├── index.html    # home page and product catalog
    ├── custom.html   # custom perfume builder
    ├── cart.html
    ├── wishlist.html
    ├── about.html
    ├── contact.html
    ├── script.js     # frontend logic
    ├── styles.css
    └── images/
```

---

Product names and images belong to their respective brands and are used for this educational project only.
