import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import LoginForm from "../components/Login/LoginForm";

export default function Login() {
  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-25 ">
        <LoginForm />
      </main>
      <Footer />
    </>
  );
}
