                        // DOM ELEMENTS

const container = document.querySelector(".coffee-grid")

const cartButton = document.querySelector(".cart-btn")
const cartDrawer = document.querySelector(".cart-drawer")
const cartClose = document.querySelector(".cart-close")
const cartMessage = document.querySelector(".cart-message")
const totalPriceDisplay = document.querySelector(".total-price")
const receiptItemsContainer = document.querySelector(".receipt-items")
const receiptTotalDisplay = document.querySelector(".receipt-total")
const receiptModal = document.querySelector(".receipt-modal")
const receiptCloseBtn = document.querySelector(".receipt-close")
const checkoutButton = document.querySelector(".checkout-btn")

                        // PRODUCTS CATALOG
const products = [
    {
        id: "cappuccino",
        name: "Cappuccino",
        description: "Smooth espresso with steamed milk and foam.",
        priceCents: 400,
        image: "design2/cappuccino.jpg",
        available: true
    },
    {
        id: "espresso",
        name: "Espresso",
        description: "Rich and intense coffee with a bold flavor.",
        priceCents: 350,
        image: "design2/espresso.jpg",
        available: true
    },
    {
        id: "mocha",
        name: "Mocha",
        description: "Chocolate-flavored coffee with steamed milk.",
        priceCents: 450,
        image: "design2/mocha.jpg",
        available: true
    },
    {
        id: "caramel-latte",
        name: "Caramel Latte",
        description: "Espresso with steamed milk and caramel syrup.",
        priceCents: 425,
        image: "design2/caramel.jpg",
        available: true
    }
]                        

const cart = []         // CART ITEMS

// _____________________CALCULATION OF CART___________

function calculateItemSubtotal(cartItem) {
    const product = products.find(product => product.id === cartItem.productId)

    if (product === undefined) {
        return { success: false, error: "Product does not exist!" }
    }
    const subTotal = product.priceCents * cartItem.quantity

    return { success: true, subtotal: subTotal }
}

function calculateCartTotal() {
    let total = 0
    for (const item  of cart) {
        const result = calculateItemSubtotal(item)
        
        if (result.success === false){
            return result
        }

        total += result.subtotal
    }
    return { success: true, total: total }
}



// _____________________RENDERING CART, RECEIPT AND PRODUCTS____________

function formatPrice(priceCents) {
    return `$${(priceCents / 100).toFixed(2)}`
}

function addToCart(productId) {
    const foundProduct = products.find(product => product.id === productId)
    if (!foundProduct) {
        return "Product does not exist!"
    }
    if (foundProduct.available === false) {
        return "Sorry, this product is not available now! "
    }


    const cartItem = cart.find (item => item.productId === productId)
    if (cartItem) {
        cartItem.quantity++
    }else {
        cart.push({ productId, quantity: 1 })
    }

    return true
    
}

function updateCartQuantity(productId, change){
    const cartItem = cart.find(item => item.productId === productId)

    if (cartItem === undefined) {
        return false
    }

    const newQuantity = cartItem.quantity + change
    const cartItemIndex = cart.indexOf(cartItem)
    if (newQuantity <= 0) {
        cart.splice(cartItemIndex, 1)
    }else{
        cartItem.quantity = newQuantity
    }
    return true
}

function removeFromCart(productId) {
    const cartItem = cart.find(item => item.productId === productId)
    
    if (cartItem === undefined) {
        return false
    }

    const cartItemIndex = cart.indexOf(cartItem)

    cart.splice(cartItemIndex, 1)
    return true
}

function synchronizeCartAvailability() {
    const validCartItems = []
    const removedItems = []

    for (const cartItem of cart) {
        const product = products.find(
            catalogProduct => catalogProduct.id === cartItem.productId
        )

        if (product && product.available === true) {
            validCartItems.push(cartItem)
        } else {
            removedItems.push({
                productId: cartItem.productId,
                name: product ? product.name : "Unknown product",
                reason: product ? "unavailable" : "missing"
            })
        }
    }

    cart.splice(0, cart.length, ...validCartItems)

    return removedItems
}

function updateCartCount() {
    const cartCount = document.querySelector(".cart-count")
    cartCount.textContent = cart.length
}

function showCartMessage(removedItems) {
    if (removedItems.length === 0) {
        cartMessage.textContent = ""
        return
    }

    let removalVerb;
    let availabilityPhrase;

    if (removedItems.length === 1){
        removalVerb = "was"
        availabilityPhrase = "it is"
    }else{
        removalVerb = "were"
        availabilityPhrase = "they are"
    }


    const productNames = removedItems
    .map(removedItem => removedItem.name)
    .join(", ")

    cartMessage.textContent = `${productNames} 
    ${removalVerb} removed from your cart because ${availabilityPhrase} no longer available.`

    return cartMessage
}

function renderCart() {
    const cartItems = document.querySelector(".cart-items")
    
    cartItems.innerHTML = ""

    const totalResult = calculateCartTotal()
    if (totalResult.success === false){
        cartItems.textContent = totalResult.error
        return
    }
    totalPriceDisplay.textContent = formatPrice(totalResult.total)
    
    if (cart.length === 0){
        cartItems.textContent = "Cart is empty!"
    }else{
        for (const item of cart) {
            const product = products.find(
                catalogProduct => catalogProduct.id === item.productId
            )

            const cartItem = document.createElement("div")
            cartItem.classList.add("cart-item")
            cartItems.appendChild(cartItem)

            const name = document.createElement("h3")
            name.textContent = product.name
            cartItem.appendChild(name)

            const price = document.createElement("p")
            price.textContent = formatPrice(product.priceCents)
            cartItem.appendChild(price)


            const subtotalResult = calculateItemSubtotal(item)
            if (subtotalResult.success === false){
                cartItems.textContent = subtotalResult.error
                return
            }else{
                const subTotalDisplay = document.createElement("span")
                subTotalDisplay.textContent = "SubTotal: " + formatPrice(subtotalResult.subtotal)
                cartItem.appendChild(subTotalDisplay)
            }


            const quantityController = document.createElement("div")
            quantityController.classList.add("quantity-controller")
            cartItem.appendChild(quantityController)

            const minusButton = document.createElement("button")
            minusButton.type = "button"
            minusButton.textContent = "−"
            quantityController.appendChild(minusButton)

            minusButton.addEventListener("click", function () {
                const result = updateCartQuantity(item.productId, -1)

                if (result === true){
                    updateCartCount()
                    renderCart()
                }
            } )

            const quantity = document.createElement("span")
            quantity.textContent = item.quantity
            quantityController.appendChild(quantity)

            const plusButton = document.createElement("button")
            plusButton.type = "button"
            plusButton.textContent = "+"
            quantityController.appendChild(plusButton)

            plusButton.addEventListener("click", function () {
                const result = updateCartQuantity(item.productId, 1)

                if (result === true) {
                    updateCartCount()
                    renderCart()
                }
            })

            const removeCartItem = document.createElement("button")
            removeCartItem.classList.add("remove-btn")
            removeCartItem.type = "button"
            removeCartItem.textContent = "🗑"
            removeCartItem.labels = "Remove product from cart"
            cartItem.appendChild(removeCartItem)

            removeCartItem.addEventListener("click", function() {
                const result = removeFromCart(item.productId)

                if (result === true) {
                    updateCartCount()
                    renderCart()
                }
            })


        }


    }
}

function renderReceipt(receipt) {
    receiptItemsContainer.innerHTML = ""
    
    for (const item of receipt.items) {
        const itemRow = document.createElement("div")
        itemRow.classList.add("receipt-row")
        receiptItemsContainer.appendChild(itemRow)

        const receiptItemName = document.createElement("h4")
        receiptItemName.textContent = item.name
        itemRow.appendChild(receiptItemName)  

        const receiptItemQuantity = document.createElement("p")
        receiptItemQuantity.textContent = item.quantity
        itemRow.appendChild(receiptItemQuantity)

        const receiptItemSubtotal = document.createElement("p")
        receiptItemSubtotal.textContent = formatPrice(item.subtotalCents)
        itemRow.appendChild(receiptItemSubtotal)
        
        


    }

    receiptTotalDisplay.textContent = formatPrice(receipt.totalCents)


}


cartButton.addEventListener("click", function () {
    cartDrawer.classList.toggle("open")
    const isOpening = !cartDrawer.classList.contains("open")
    if (!isOpening){
        const removedItems = synchronizeCartAvailability()
        updateCartCount()
        renderCart()
        showCartMessage(removedItems)
    }
    
})


cartClose.addEventListener("click", function () {
    cartDrawer.classList.remove("open")
})

receiptCloseBtn.addEventListener("click", function() {
    receiptModal.classList.remove("open")


})

checkoutButton.addEventListener("click", function () {

    // 1. Validate empty cart
    if (cart.length === 0) {
        cartMessage.textContent = "Your cart is empty. Please add products before checkout."
        return
    }

    // 2. Check product availability
    const removedItems = synchronizeCartAvailability()

    // 3. Stop checkout if products were removed
    if (removedItems.length > 0) {
        updateCartCount()
        renderCart()
        showCartMessage(removedItems)
        return
    }

    // 4. Generate receipt
    const receipt = generateReceipt()

    // 5. Validate receipt
    if (receipt.success === false) {
        cartMessage.textContent = receipt.error
        return
    }

    // 6. Render receipt
    renderReceipt(receipt)

    // 7. Complete simulated order
    cart.splice(0, cart.length)

    updateCartCount()
    renderCart()

    // 8. Change UI
    cartDrawer.classList.remove("open")
    receiptModal.classList.add("open")

})


for (const product of products) {

    const newCard = document.createElement("div")
    newCard.classList.add("coffee-card")

    container.appendChild(newCard)


    const cardImage = document.createElement("div")
    cardImage.classList.add("card-image")

    newCard.appendChild(cardImage)


    const image = document.createElement("img")
    image.src = product.image

    cardImage.appendChild(image)


    const cardContent = document.createElement("div")
    cardContent.classList.add("card-content")

    newCard.appendChild(cardContent)


    const title = document.createElement("h3")
    title.textContent = product.name

    cardContent.appendChild(title)


    const description = document.createElement("p")
    description.textContent = product.description

    cardContent.appendChild(description)


    const cardFooter = document.createElement("div")
    cardFooter.classList.add("card-footer")

    cardContent.appendChild(cardFooter)


    const price = document.createElement("span")
    price.textContent = formatPrice(product.priceCents)
    price.classList.add("price")

    cardFooter.appendChild(price)


    const button = document.createElement("button")
    button.classList.add("card-btn")
    button.textContent = "Order Now"

    cardFooter.appendChild(button)


    button.addEventListener("click", function () {
        const result = addToCart(product.id)
        
        if (result === true) {
            updateCartCount()
            renderCart()         
        }else {
            alert(result)
        }
    })
}

// ________________________ GENERATING RECEIPT______________

function generateReceipt() {
    const receiptItems = []
    let totalCents = 0

    for (const item of cart) {

        const receiptItem = {}        
        const result = calculateItemSubtotal(item)

        let subtotalResult;
        if (result.success === false){
            return {success: false, error: result.error}
        }else{
            subtotalResult = result.subtotal
        }

        const product = products.find(product => product.id === item.productId)
      
        receiptItem.productId = item.productId
        receiptItem.name = product.name
        receiptItem.quantity = item.quantity
        receiptItem.unitPriceCents = product.priceCents
        receiptItem.subtotalCents = subtotalResult
        totalCents += subtotalResult

        receiptItems.push(receiptItem)

    }

    return {success: true, items: receiptItems, totalCents: totalCents}
}