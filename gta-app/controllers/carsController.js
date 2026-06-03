const db = require("../models/db");

exports.getAllCars = (req, res) => {

    db.query(
        "SELECT * FROM cars WHERE deleted = 0",
        (err, results) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json(results);

        }
    );

};

exports.getDeletedCars = (req, res) => {

    db.query(
        "SELECT * FROM cars WHERE deleted = 1",
        (err, results) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json(results);

        }
    );

};

exports.getCarById = (req, res) => {

    const { id } = req.params;

    db.query(
        "SELECT * FROM cars WHERE id = ?",
        [id],
        (err, results) => {

            if (err) {
                return res.status(500).json(err);
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Voiture introuvable"
                });
            }

            res.json(results[0]);

        }
    );
};

exports.createCar = (req, res) => {

    const {
        name,
        brand,
        price,
        speed,
        image_url
    } = req.body;

    db.query(
        "INSERT INTO cars(name, brand, price, speed, image_url) VALUES (?, ?, ?, ?, ?)",
        [name, brand, price, speed, image_url || null],
        (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.status(201).json({
                message: "Voiture ajoutée",
                id: result.insertId
            });

        }
    );

};

exports.updateCar = (req, res) => {

    const { id } = req.params;

    const {
        name,
        brand,
        price,
        speed,
        image_url
    } = req.body;

    db.query(
        `UPDATE cars
         SET name = ?, brand = ?, price = ?, speed = ?, image_url = ?
         WHERE id = ?`,
        [name, brand, price, speed, image_url || null, id],
        (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Voiture modifiée"
            });

        }
    );

};

exports.deleteCar = (req, res) => {

    const { id } = req.params;

    db.query(
        "UPDATE cars SET deleted = 1 WHERE id = ?",
        [id],
        (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Voiture supprimée"
            });

        }
    );

};

exports.restoreCar = (req, res) => {

    const { id } = req.params;

    db.query(
        "UPDATE cars SET deleted = 0 WHERE id = ?",
        [id],
        (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Voiture restaurée"
            });

        }
    );

};