package com.shiori.user;

public record LoginResponse(
        String message,
        String username,
        String role
        ) {

}
