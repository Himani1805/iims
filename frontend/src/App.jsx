import { Box } from "@chakra-ui/react";
import React from "react";
import Header from "./Components/Header/Header";
import Router from "./Router/Router";

export default function App() {
  return (
    <Box minH="100vh" bg="#f7fafc" overflowX="hidden">
      <Header />
      <Box as="main" maxW="1400px" mx="auto" w="100%" pb={{ base: 8, md: 10 }}>
        <Router />
      </Box>
    </Box>
  );
}
