package falag.youssef.orders;

import feign.RequestInterceptor;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

// Loaded only in the InventoryClient child context.
public class InventoryAuthorization {
    @Bean
    RequestInterceptor userToken() {
        return request -> {
            if (SecurityContextHolder.getContext().getAuthentication() instanceof JwtAuthenticationToken user) {
                request.header(HttpHeaders.AUTHORIZATION, "Bearer " + user.getToken().getTokenValue());
            }
        };
    }
}
