const db = require("../models/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {

    try {

        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO users(username, password) VALUES (?, ?)",
            [username, hashedPassword],
            (err, result) => {

                if (err) {
                    return res.status(500).json({
                        message: "Utilisateur déjà existant ou erreur SQL"
                    });
                }

                res.status(201).json({
                    message: "Utilisateur créé"
                });
            }
        );

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

exports.login = (req, res) => {

    const { username, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE username = ?",
        [username],
        async (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Erreur serveur"
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    message: "Utilisateur introuvable"
                });
            }

            const user = results[0];

            const isMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!isMatch) {
                return res.status(401).json({
                    message: "Mot de passe incorrect"
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    username: user.username
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "24h"
                }
            );

            res.json({
                message: "Connexion réussie",
                token
            });

        }
    );

};
