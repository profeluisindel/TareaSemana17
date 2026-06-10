
const express = require('express');
require('dotenv').config();


const app = express();
const port = process.env.PORT || 3000;


// Middleware para JSON
app.use(express.json());

// Middleware para formularios
app.use(express.urlencoded({ extended: true }));

//Configuramos nuestro archivo
const fs = require('fs');
const path = require('path');
const { json } = require('stream/consumers');

const usersFilePath = path.join(__dirname, 'Estudiantes.json');


app.get('/users', (req, res) => {
  fs.readFile(usersFilePath, 'utf8', (error, data) => {
    if (error) {
      return res.status(500).json({
        error: "Error con la conexión de datos"
      });
    }    
    const users = JSON.parse(data);
    res.json(users);
  });
});



app.post('/users', (req, res) => {

    const newUser = req.body;

    fs.readFile(usersFilePath, 'utf8', (error, data) => {
        if (error) {
            return res.status(500).json({
                error: "Error con la conexión de datos"
            });
        }

            // Validación del nombre
    if (!newUser.name || newUser.name.length < 3) {
        return res.status(400).json({ error: "El nombre debe tener al menos 3 caracteres" });
    }

    // Validación del email con expresión regular
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!newUser.email || !emailRegex.test(newUser.email)) {
        return res.status(400).json({ error: "El email no es válido" });
    }


        const users = JSON.parse(data);
        
        users.push(newUser);
        fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), (err)=>{
                if(err){
                    return res.status(500).json({error: "Error al guardar el usuario" });
                }
            res.status(201).json(newUser);
        })
    });
});



app.put('/users/:id', (req, res) => {
    
    const userId = parseInt(req.params.id, 10);
    const updatedUser = req.body;

    fs.readFile(usersFilePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({
                error: 'Error con conexión de datos.'
            });
        }
        let users = JSON.parse(data); users = users.map(user =>
            user.id === userId ? { ...user, ...updatedUser } : user
        );

        fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), err => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error al actualizar el usuario'
                    });
                }
                res.json({
                    message: 'Usuario actualizado correctamente',
                    users
                });
            }
        );
    });
});


app.delete('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id, 10);

    fs.readFile(usersFilePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({
                error: "Error con conexión de datos"
            });
        }

        let users = JSON.parse(data);

        users = users.filter(user => user.id !== userId);

        fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), (err) => {
                if (err) {
                    return res.status(500).json({
                        error: "Error al eliminar usuario"
                    });
                }
                 res.json({
                    message: 'Usuario eliminado correctamente',                    
                });
                res.status(204).send();
            }
        );
    });
});

app.listen(port, () => {
      console.log(`Servidor corriendo en http://localhost:${port}`);
});