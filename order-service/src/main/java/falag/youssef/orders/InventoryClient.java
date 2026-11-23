package falag.youssef.orders;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "inventory-service", url = "${inventory.url}", configuration = InventoryAuthorization.class)
interface InventoryClient {
    record Product(String id, String name, String category) {}

    @GetMapping("/api/products/{id}")
    Product findProduct(@PathVariable("id") String id);
}
