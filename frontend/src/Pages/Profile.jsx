import { Badge, Box, Flex, Text } from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { Button } from "@chakra-ui/react";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, homePath } = useAuth();

  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex justify="space-between" align="center" mb={5} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize={{ base: "20px", md: "26px" }} fontWeight="700" color="#1B3A4B">
            Profile
          </Text>
          <Text fontSize="sm" color="gray.600">
            Your account details
          </Text>
        </Box>
        <Button as={RouterLink} to={homePath} variant="outline" borderColor="#1B3A4B">
          Back
        </Button>
      </Flex>

      <Box bg="white" border="1px solid #e2e8f0" borderRadius="12px" p={{ base: 4, md: 6 }} maxW="520px">
        <Text fontSize="xl" fontWeight="700" color="#1B3A4B" mb={1}>
          {user?.name || "-"}
        </Text>
        <Flex gap={2} mb={4} flexWrap="wrap">
          {user?.designation && <Badge colorScheme="teal">{user.designation}</Badge>}
          <Badge colorScheme="purple">{user?.role || "user"}</Badge>
        </Flex>
        <Box fontSize="sm" color="gray.700">
          <Text mb={2}>
            <Text as="span" fontWeight="600" color="gray.500">
              Email:{" "}
            </Text>
            {user?.email || "-"}
          </Text>
          <Text mb={2}>
            <Text as="span" fontWeight="600" color="gray.500">
              Designation:{" "}
            </Text>
            {user?.designation || "Not set"}
          </Text>
          <Text>
            <Text as="span" fontWeight="600" color="gray.500">
              Access role:{" "}
            </Text>
            {user?.role || "user"}
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
