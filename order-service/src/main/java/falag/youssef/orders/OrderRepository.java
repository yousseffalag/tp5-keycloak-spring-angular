package falag.youssef.orders;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface OrderRepository extends JpaRepository<PurchaseOrder, String> {
    @EntityGraph(attributePaths = "items")
    List<PurchaseOrder> findAllByOrderByOrderDateDescIdDesc();

    @Override
    @EntityGraph(attributePaths = "items")
    Optional<PurchaseOrder> findById(String id);
}
