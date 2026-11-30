import { Button, Flex, Heading, Text } from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink } from "react-router-dom";

export default function Error() {
  return (
    <Flex
      minH={{ base: "50vh", md: "60vh" }}
      justifyContent="center"
      alignItems="center"
      direction="column"
      gap={3}
      px={4}
      textAlign="center"
    >
      <Heading fontSize={{ base: "22px", md: "32px" }} color="#1B3A4B">
        404 — Page Not Found
      </Heading>
      <Text color="gray.600" maxW="420px">
        This route does not exist. Go back to the dashboard or home page.
      </Text>
      <Button as={RouterLink} to="/" bg="#1B3A4B" color="white" _hover={{ bg: "#14303e" }}>
        Go Home
      </Button>
    </Flex>
  );
}
