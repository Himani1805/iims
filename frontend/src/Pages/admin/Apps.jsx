import { Box, Flex, Image, Text } from "@chakra-ui/react";
import React from "react";
import { Link } from "react-router-dom";

export default function Apps({ data, count = 0, basePath = "/admin/dashboard" }) {
  const endPoint = data.endPoint;
  return (
    <Link to={`${basePath}/${endPoint}`} style={{ textDecoration: "none", width: "100%" }}>
      <Flex
        w="100%"
        minH={{ base: "108px", md: "118px" }}
        flexDirection="column"
        justifyContent="space-evenly"
        alignItems="center"
        boxShadow="rgba(60, 64, 67, 0.3) 0px 1px 2px 0px, rgba(60, 64, 67, 0.15) 0px 2px 6px 2px"
        backgroundColor="white"
        padding={{ base: "8px 6px", md: "10px 7px" }}
        borderRadius="8px"
        position="relative"
        transition="transform 0.15s ease, box-shadow 0.15s ease"
        _hover={{ transform: "translateY(-2px)", boxShadow: "md" }}
      >
        {count > 0 && (
          <Box
            position="absolute"
            top="4px"
            right="6px"
            bg="#1B3A4B"
            color="white"
            fontSize="10px"
            px="6px"
            py="1px"
            borderRadius="999px"
            minW="18px"
            textAlign="center"
          >
            {count > 99 ? "99+" : count}
          </Box>
        )}
        <Flex h="50%" alignItems="center" justifyContent="center">
          <Image
            src={data.image}
            width={{ base: "24px", md: "28px" }}
            height={{ base: "24px", md: "28px" }}
            objectFit="contain"
            alt=""
            loading="lazy"
          />
        </Flex>
        <Flex h="50%" alignItems="center" px={1}>
          <Text
            fontSize={{ base: "11px", md: "12px" }}
            color="gray.600"
            textAlign="center"
            noOfLines={3}
            lineHeight="1.25"
          >
            {data.title}
          </Text>
        </Flex>
      </Flex>
    </Link>
  );
}
