import React from "react";
import NavBar from "./components/navbar/BlogNavbar";
import Footer from "./components/footer/Footer";
import Home from "./views/home/Home";
import Blog from "./views/blog/Blog";
import NewBlogPost from "./views/new/New";
import Login from "./views/auth/Login";
import {
	BrowserRouter as Router,
	Routes,
	Route,
	Outlet,
} from "react-router-dom";

function App() {
	return (
		<Router>
			<Routes>
				<Route
					path="/login"
					element={<Login />}
				/>

				<Route
					element={
						<>
							<NavBar />
							<Outlet />
							<Footer />
						</>
					}>
					<Route>
						<Route
							path="*"
							element={<Home />}
						/>
						<Route
							path="/"
							exact
							element={<Home />}
						/>
						<Route
							path="/blog/:id"
							element={<Blog />}
						/>
						<Route
							path="/new"
							element={<NewBlogPost />}
						/>
					</Route>
				</Route>
			</Routes>
		</Router>
	);
}

export default App;
