package falag.youssef.orders;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class ProductItem {
    @Id
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private PurchaseOrder order;
    private String productId;
    private int quantity;
    private BigDecimal price;

    public String getProductId() { return productId; }
    public int getQuantity() { return quantity; }
    public BigDecimal getPrice() { return price; }
}
