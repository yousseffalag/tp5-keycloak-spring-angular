package falag.youssef.inventory;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class InventoryController {
    private final ProductRepository products;
    private final CustomerRepository customers;

    InventoryController(ProductRepository products, CustomerRepository customers) {
        this.products = products;
        this.customers = customers;
    }

    @GetMapping("/products")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Product> products() {
        return products.findAll(Sort.by("id"));
    }

    @GetMapping("/products/{id}")
    @PreAuthorize("hasAnyAuthority('USER','ADMIN')")
    public Product product(@PathVariable String id) {
        return products.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/customers")
    @PreAuthorize("hasAuthority('USER')")
    public List<Customer> customers() {
        return customers.findAll(Sort.by("id"));
    }
}
