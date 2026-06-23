import { Router } from "express";
import Author from "./model.js";
import Blog from "../blogs/model.js";
import cloudinaryUploader from "../../config/index.js";
import { JWTAuthMiddleware } from "../../lib/auth/index.js";
export const authorRoute = Router();

authorRoute.get("/", JWTAuthMiddleware, async (req, res, next) => {
	try {
		let authors = await Author.find();
		res.send(authors);
	} catch (error) {
		next(error);
	}
});

authorRoute.get("/:id", JWTAuthMiddleware, async (req, res, next) => {
	try {
		let author = await Author.findById(req.params.id);
		res.send(author);
	} catch (error) {
		next(error);
	}
});

authorRoute.get("/:id/blogs", JWTAuthMiddleware, async (req, res, next) => {
	try {
		let author = await Blog.find({
			author: req.params.id,
		}).populate({ path: "author", select: ["name", "lastName", "avatar"] });
		res.send(author);
	} catch (error) {
		next(error);
	}
});

// Registrazione pubblica: nessun token richiesto, ma i campi sono whitelistati
// per impedire che il client si assegni un "role" arbitrario (es. Admin).
authorRoute.post("/", async (req, res, next) => {
	try {
		const { name, lastName, email, password, birthday, avatar } = req.body;
		let author = await Author.create({
			name,
			lastName,
			email,
			password,
			birthday,
			avatar,
		});
		res.status(201).send(author);
	} catch (error) {
		next(error);
	}
});
authorRoute.put("/:id", JWTAuthMiddleware, async (req, res, next) => {
	try {
		let author = await Author.findByIdAndUpdate(req.params.id, req.body, {
			new: true,
		});
		res.send(author);
	} catch (error) {
		next(error);
	}
});

authorRoute.patch(
	"/:id/avatar",
	JWTAuthMiddleware,
	cloudinaryUploader,
	async (req, res, next) => {
		try {
			console.log(req.file);
			let updated = await Author.findByIdAndUpdate(
				req.params.id,
				{ avatar: req.file.path },
				{ new: true },
			);
			res.send(updated);
		} catch (error) {
			next(error);
		}
	},
);

authorRoute.delete("/:id", JWTAuthMiddleware, async (req, res, next) => {
	try {
		await Author.deleteOne({
			_id: req.params.id,
		});
		res.sendStatus(204);
	} catch (error) {
		next(error);
	}
});
