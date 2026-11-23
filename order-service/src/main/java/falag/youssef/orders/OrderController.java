package falag.youssef.orders;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
@PreAuthorize("hasAuthority('USER')")
public class OrderController {
    public record Summary(String id, LocalDate date, String customer, OrderState state, int itemCount, BigDecimal total) {}
    public record Line(String productId, String name, String category, int quantity, BigDecimal price, BigDecimal amount) {}
    public record Detail(Summary order, List<Line> items) {}

    private final OrderRepository orders;
    private final InventoryClient inventory;

    OrderController(OrderRepository orders, InventoryClient inventory) {
        this.orders = orders;
        this.inventory = inventory;
    }

    @GetMapping
    public List<Summary> list() {
        return orders.findAllByOrderByOrderDateDescIdDesc().stream().map(this::summary).toList();
    }

    @GetMapping("/{id}")
    public Detail detail(@PathVariable String id) {
        var order = orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        var lines = order.getItems().stream().map(item -> {
            var product = inventory.findProduct(item.getProductId());
            return new Line(product.id(), product.name(), product.category(), item.getQuantity(),
                    item.getPrice(), amount(item));
        }).toList();
        return new Detail(summary(order), lines);
    }

    private Summary summary(PurchaseOrder order) {
        var total = order.getItems().stream().map(this::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new Summary(order.getId(), order.getOrderDate(), order.getCustomer(), order.getState(),
                order.getItems().size(), total);
    }

    private BigDecimal amount(ProductItem item) {
        return item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
    }
}
