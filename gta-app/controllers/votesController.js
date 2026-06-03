const db = require("../models/db");

exports.voteCar = (req, res) => {

    const userId = req.user.id;
    const carId = req.params.id;

    db.query(
        "INSERT INTO car_votes(user_id, car_id) VALUES (?, ?)",
        [userId, carId],
        (err, result) => {

            if (err) {

                if (err.code === "ER_DUP_ENTRY") {

                    return res.status(400).json({
                        message: "Vous avez déjà voté pour cette voiture"
                    });

                }

                return res.status(500).json(err);
            }

            res.json({
                message: "Vote enregistré"
            });

        }
    );

};

exports.getVotes = (req, res) => {

    const carId = req.params.id;

    db.query(
        `SELECT COUNT(*) AS votes
         FROM car_votes
         WHERE car_id = ?`,
        [carId],
        (err, results) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json(results[0]);

        }
    );

};
