import Layout from "../components/layout/Layout";
import AppRoutes from "./routes";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-navy-bg via-deep-bg to-deep-bg">
      <Layout>
        <AppRoutes />
      </Layout>
    </div>
  );
}
