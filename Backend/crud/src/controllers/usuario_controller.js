import * as UsuarioModel from "../models/userModel.js";

export const getUsuarios = async (req, res) => {
  try {
    const usuarios = await UsuarioModel.getAllUsuarios();
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getUsuario = async (req, res) => {
  try {
    const usuario = await UsuarioModel.getUsuarioById(req.params.id);
    if (!usuario) return res.status(404).json({ message: "Usuario no encontrado" });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const addUsuario = async (req, res) => {
  const { nombre, apellido, correo, contraseña, fechaNacimiento, genero, tipoUsuario } = req.body;
  try {
    const nuevo = await UsuarioModel.createUsuario(nombre, apellido, correo, contraseña, fechaNacimiento, genero, tipoUsuario);
    res.status(201).json(nuevo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const editUsuario = async (req, res) => {
  const { nombre, apellido, correo, genero, tipoUsuario, activo } = req.body;
  try {
    const actualizado = await UsuarioModel.updateUsuario(req.params.id, nombre, apellido, correo, genero, tipoUsuario, activo);
    if (!actualizado) return res.status(404).json({ message: "Usuario no encontrado" });
    res.json(actualizado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const removeUsuario = async (req, res) => {
  try {
    const eliminado = await UsuarioModel.deleteUsuario(req.params.id);
    if (!eliminado) return res.status(404).json({ message: "Usuario no encontrado" });
    res.json(eliminado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
