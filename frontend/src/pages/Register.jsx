import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import RegisterForm from "../components/Register/RegisterForm";

export default function Login() {
  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-25 ">
        <RegisterForm />
      </main>
      <Footer />
    </>
  );
}
