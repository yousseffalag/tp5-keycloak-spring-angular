package falag.youssef.orders;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "orders")
public class PurchaseOrder {
    @Id
    private String id;
    private LocalDate orderDate;
    private String customer;
    @Enumerated(EnumType.STRING)
    private OrderState state;
    @OneToMany(mappedBy = "order")
    @OrderBy("id ASC")
    private List<ProductItem> items;

    public String getId() { return id; }
    public LocalDate getOrderDate() { return orderDate; }
    public String getCustomer() { return customer; }
    public OrderState getState() { return state; }
    public List<ProductItem> getItems() { return items; }
}
