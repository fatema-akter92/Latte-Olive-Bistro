from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from api.models import (
    Category,
    FoodItem,
    RestaurantTable,
    Cart,
    Order,
    OrderItem,
    Payment,
)

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed rich restaurant data (users, 8 categories, 24 dishes, 12 tables, sample orders)'

    def handle(self, *args, **options):
        # 1. Users — Admin is exclusively `meem`
        User.objects.filter(username='admin').delete()
        admin_user, created = User.objects.get_or_create(
            username='meem',
            defaults={
                'email': 'meem@latteolivebistro.com',
                'first_name': 'Meem',
                'last_name': 'Owner',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
                'phone': '+880 1700-000100',
            },
        )
        admin_user.set_password('meem123')
        admin_user.role = 'admin'
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()

        staff_user, created = User.objects.get_or_create(
            username='staff',
            defaults={
                'email': 'staff@lattebistro.com',
                'first_name': 'Elena',
                'last_name': 'Vance',
                'role': 'staff',
                'phone': '+1 555-0101',
            },
        )
        if created:
            staff_user.set_password('staff123')
            staff_user.save()

        customers_seed = [
            ('customer', 'customer@example.com', 'Sophia', 'Bennett', '+1 555-0199', '42 Olive Grove Ave, Suite 4B'),
            ('liam', 'liam@example.com', 'Liam', 'Carter', '+1 555-0144', '18 Sandstone Rd, Apt 2'),
            ('maya', 'maya@example.com', 'Maya', 'Rahman', '+1 555-0177', '90 Maplewood Blvd'),
        ]
        customer_objs = []
        for uname, email, fn, ln, phone, addr in customers_seed:
            cu, created = User.objects.get_or_create(
                username=uname,
                defaults={
                    'email': email,
                    'first_name': fn,
                    'last_name': ln,
                    'role': 'customer',
                    'phone': phone,
                    'address': addr,
                },
            )
            if created:
                cu.set_password('customer123')
                cu.save()
            Cart.objects.get_or_create(user=cu)
            customer_objs.append(cu)

        # 2. Categories (8 rich categories)
        categories_data = [
            ('Starters & Appetizers', 'Warm artisan breads, crispy bites, and shareable small plates'),
            ('Wood-Fired Pizza', 'Hand-stretched sourdough pizzas baked in our stone oven'),
            ('Gourmet Burgers', 'Dry-aged beef and crispy chicken burgers on toasted brioche'),
            ('Pasta & Risotto', 'Silky house-made pastas and slow-simmered Italian risottos'),
            ('Rice & Grill Platters', 'Char-grilled meats and fragrant saffron rice platters'),
            ('Salads & Bowls', 'Crisp seasonal greens, grains, and Mediterranean harvest bowls'),
            ('Crafted Drinks', 'Signature mocktails, artisan iced coffees, and fresh juices'),
            ('Artisan Desserts', 'House-baked pastries, tiramisu, and warm sweet finishes'),
            ('Bangladeshi Specials', 'Royal Kacchi Biryani, Shorshe Ilish, Beef Bhuna & traditional platters'),
            ('Bangladeshi Street & Drinks', 'Crispy Fuchka, Chotpoti, Shingara, Borhani & Bogura Mishti Doi'),
        ]
        categories = {}
        for name, desc in categories_data:
            cat, _ = Category.objects.get_or_create(name=name, defaults={'description': desc})
            categories[name] = cat

        # 3. Food Items (24 dishes)
        foods_data = [
            # Starters
            ('Garlic Herb Bruschetta', 'Toasted sourdough topped with vine-ripened tomatoes, basil, and aged balsamic.', 'Starters & Appetizers', Decimal('8.50'), True, 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=800&q=80'),
            ('Truffle Parmesan Fries', 'Hand-cut crispy fries tossed in rosemary, sea salt, and grated parmesan.', 'Starters & Appetizers', Decimal('7.50'), True, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80'),
            ('Crispy Calamari Rings', 'Lightly dusted calamari served with roasted garlic lemon aioli.', 'Starters & Appetizers', Decimal('11.50'), False, 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80'),

            # Pizza
            ('Truffle Margherita Pizza', 'San Marzano tomatoes, fresh buffalo mozzarella, basil, and black truffle oil.', 'Wood-Fired Pizza', Decimal('16.50'), True, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80'),
            ('Smoky Pepperoni & Honey', 'Crispy cup-and-char pepperoni, aged provolone, and Calabrian chili honey.', 'Wood-Fired Pizza', Decimal('18.00'), True, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80'),
            ('Wild Mushroom & Fontina', 'Roasted cremini mushrooms, caramelized onions, thyme, and melted fontina.', 'Wood-Fired Pizza', Decimal('17.25'), True, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'),

            # Burgers
            ('Classic Brioche Smash Burger', 'Double dry-aged beef patty, caramelized onions, aged cheddar, and house aioli.', 'Gourmet Burgers', Decimal('14.75'), True, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80'),
            ('Crispy Herb Chicken Burger', 'Buttermilk fried chicken thigh, olive-herb slaw, and pickles on brioche.', 'Gourmet Burgers', Decimal('13.50'), True, 'https://images.unsplash.com/photo-1615719413546-198b25453f85?auto=format&fit=crop&w=800&q=80'),
            ('Smoked BBQ Bacon Burger', 'Flame-grilled beef, crispy turkey bacon, smoky BBQ glaze, and onion rings.', 'Gourmet Burgers', Decimal('15.95'), True, 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=80'),

            # Pasta & Risotto
            ('Creamy Wild Mushroom Risotto', 'Arborio rice slow-cooked in herb broth with porcini mushrooms and parmesan.', 'Pasta & Risotto', Decimal('18.50'), True, 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&q=80'),
            ('Rigatoni Alla Vodka', 'Al dente rigatoni tossed in silky tomato cream sauce with fresh basil.', 'Pasta & Risotto', Decimal('16.00'), True, 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80'),
            ('Garlic Prawn Linguine', 'Sautéed tiger prawns, cherry tomatoes, chili flakes, and lemon herb butter.', 'Pasta & Risotto', Decimal('21.00'), True, 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80'),

            # Rice & Grill Platters
            ('Saffron Herb Chicken Rice', 'Grilled rosemary chicken breast over fragrant saffron basmati with roasted veggies.', 'Rice & Grill Platters', Decimal('17.25'), True, 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80'),
            ('Herb-Crusted Grilled Salmon', 'Atlantic salmon fillet with lemon caper butter, wild rice, and asparagus.', 'Rice & Grill Platters', Decimal('23.50'), True, 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80'),
            ('Chargrilled Lamb Chops', 'Marinated lamb chops served with garlic mashed potatoes and mint jus.', 'Rice & Grill Platters', Decimal('26.00'), True, 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80'),

            # Salads & Bowls
            ('Mediterranean Harvest Bowl', 'Quinoa, roasted chickpeas, olives, cucumber, feta, and lemon tahini dressing.', 'Salads & Bowls', Decimal('14.25'), True, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'),
            ('Classic Chicken Caesar Salad', 'Crisp romaine, grilled chicken, sourdough croutons, and shaved parmesan.', 'Salads & Bowls', Decimal('13.75'), True, 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=800&q=80'),
            ('Avocado & Burrata Salad', 'Creamy burrata, sliced avocado, heirloom tomatoes, and pesto drizzle.', 'Salads & Bowls', Decimal('15.50'), True, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'),

            # Crafted Drinks
            ('Blood Orange & Rosemary Fizz', 'Fresh blood orange juice, rosemary syrup, and sparkling mineral water.', 'Crafted Drinks', Decimal('6.25'), True, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80'),
            ('Artisan Iced Matcha Latte', 'Ceremonial grade matcha whisked over oat milk and ice.', 'Crafted Drinks', Decimal('5.75'), True, 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80'),
            ('Caramel Cold Brew Latte', 'Slow-steeped cold brew coffee with house-made salted caramel cream.', 'Crafted Drinks', Decimal('5.50'), True, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80'),

            # Artisan Desserts
            ('Classic Espresso Tiramisu', 'Espresso-soaked ladyfingers layered with mascarpone cream and cocoa.', 'Artisan Desserts', Decimal('8.50'), True, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80'),
            ('Warm Pistachio Baklava', 'Flaky phyllo pastry layered with roasted pistachios and orange blossom honey.', 'Artisan Desserts', Decimal('7.95'), True, 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=800&q=80'),
            ('Salted Caramel Crème Brûlée', 'Velvety vanilla bean custard topped with caramelized cane sugar.', 'Artisan Desserts', Decimal('9.25'), True, 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?auto=format&fit=crop&w=800&q=80'),

            # Bangladeshi Specials
            ('Old Dhaka Kacchi Biryani', 'Fragrant chinigura rice slow-cooked with tender marinated mutton, saffron, potatoes, and caramelized onions.', 'Bangladeshi Specials', Decimal('14.50'), True, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80'),
            ('Shahi Morog Polao', 'Aromatic ghee-infused polao served with spiced roasted chicken, boiled egg, and plum chutney.', 'Bangladeshi Specials', Decimal('12.50'), True, 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80'),
            ('Beef Bhuna & Bhuna Khichuri', 'Slow-simmered Bangladeshi beef bhuna paired with rich lentil-rice khichuri and pickled mango.', 'Bangladeshi Specials', Decimal('13.75'), True, 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=800&q=80'),
            ('Shorshe Ilish (Mustard Hilsa)', 'Traditional Bengali Hilsa fish simmered in pungent mustard-turmeric gravy with steamed rice.', 'Bangladeshi Specials', Decimal('16.00'), True, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80'),
            ('Dhakaiya Beef Tehari', 'Tender beef cubes cooked in mustard oil and green chilies, layered with aromatic rice.', 'Bangladeshi Specials', Decimal('11.95'), True, 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=800&q=80'),

            # Bangladeshi Street & Drinks
            ('Crispy Fuchka Platter', '8 hollow semolina shells stuffed with spiced mashed potatoes, chickpeas, and tangy tamarind water.', 'Bangladeshi Street & Drinks', Decimal('6.50'), True, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80'),
            ('Special Dhaka Chotpoti', 'Warm spiced yellow peas topped with grated egg, crispy papri, and tamarind-chili sauce.', 'Bangladeshi Street & Drinks', Decimal('6.25'), True, 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=80'),
            ('Crispy Beef Shingara (4 pcs)', 'Flaky golden pastry triangles filled with spiced minced beef, potatoes, and roasted cumin.', 'Bangladeshi Street & Drinks', Decimal('5.75'), True, 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=800&q=80'),
            ('Spiced Mint Borhani', 'Traditional Bangladeshi yogurt drink blended with fresh mint, coriander, black salt, and roasted cumin.', 'Bangladeshi Street & Drinks', Decimal('3.95'), True, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=80'),
            ('Bogura Shahi Mishti Doi', 'Slow-caramelized sweet yogurt set in earthen clay pots with a hint of cardamom.', 'Bangladeshi Street & Drinks', Decimal('4.95'), True, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80'),
        ]

        food_objs = []
        for name, desc, cat_name, price, avail, img_url in foods_data:
            fi, _ = FoodItem.objects.get_or_create(
                name=name,
                defaults={
                    'description': desc,
                    'category': categories[cat_name],
                    'price': price,
                    'is_available': avail,
                    'image_url': img_url,
                },
            )
            food_objs.append(fi)

        # 4. Restaurant Tables (12 tables with interior zones & photos)
        tables_data = [
            (1, 2, 'Available', 'Window Alcove', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'),
            (2, 2, 'Occupied', 'Candlelight Corner', 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80'),
            (3, 4, 'Available', 'Main Dining Hall', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'),
            (4, 4, 'Reserved', 'Garden Patio', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80'),
            (5, 4, 'Available', 'Olive Terrace', 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80'),
            (6, 6, 'Occupied', 'Private Velvet Booth', 'https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?auto=format&fit=crop&w=800&q=80'),
            (7, 6, 'Available', 'Family Celebration Suite', 'https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=800&q=80'),
            (8, 8, 'Reserved', 'Royal Banquet Table', 'https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&w=800&q=80'),
            (9, 2, 'Available', 'Latte Coffee Nook', 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=800&q=80'),
            (10, 4, 'Available', 'Sunlit Courtyard', 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?auto=format&fit=crop&w=800&q=80'),
            (11, 6, 'Available', 'Artisan Lounge', 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80'),
            (12, 8, 'Available', 'Grand Celebration Hall', 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80'),
        ]
        for num, cap, st, zone, img in tables_data:
            tbl, _ = RestaurantTable.objects.get_or_create(
                table_number=num,
                defaults={'seating_capacity': cap, 'status': st, 'zone_name': zone, 'interior_image': img},
            )
            tbl.zone_name = zone
            tbl.interior_image = img
            tbl.save()

        # 5. Sample Orders (if fewer than 3 exist)
        if Order.objects.count() < 3:
            t3 = RestaurantTable.objects.get(table_number=3)
            t5 = RestaurantTable.objects.get(table_number=5)

            o1 = Order.objects.create(
                customer=customer_objs[0],
                table=t3,
                total_amount=Decimal('39.25'),
                status='Completed',
                notes='Extra napkins please.',
            )
            OrderItem.objects.create(order=o1, food_item=food_objs[3], quantity=2, unit_price=food_objs[3].price)
            OrderItem.objects.create(order=o1, food_item=food_objs[18], quantity=1, unit_price=food_objs[18].price)
            Payment.objects.create(order=o1, amount=o1.total_amount, payment_method='Card', payment_status='Paid', transaction_id='TXN-1001', paid_at=timezone.now())

            o2 = Order.objects.create(
                customer=customer_objs[1],
                table=t5,
                total_amount=Decimal('44.50'),
                status='Ready',
                notes='Medium rare lamb.',
            )
            OrderItem.objects.create(order=o2, food_item=food_objs[10], quantity=1, unit_price=food_objs[10].price)
            OrderItem.objects.create(order=o2, food_item=food_objs[9], quantity=1, unit_price=food_objs[9].price)
            OrderItem.objects.create(order=o2, food_item=food_objs[21], quantity=1, unit_price=food_objs[21].price)
            Payment.objects.create(order=o2, amount=o2.total_amount, payment_method='Cash', payment_status='Paid', transaction_id='TXN-1002', paid_at=timezone.now())

            o3 = Order.objects.create(
                customer=customer_objs[2],
                total_amount=Decimal('29.50'),
                status='Preparing',
                notes='No onions on burger.',
            )
            OrderItem.objects.create(order=o3, food_item=food_objs[6], quantity=2, unit_price=food_objs[6].price)
            Payment.objects.create(order=o3, amount=o3.total_amount, payment_method='Mobile Banking', payment_status='Pending')

        self.stdout.write(self.style.SUCCESS('Successfully seeded rich restaurant data (8 categories, 24 dishes, 12 tables)!'))
