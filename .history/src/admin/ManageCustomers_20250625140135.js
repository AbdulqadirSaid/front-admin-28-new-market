                                            {customer.image ? (
                                                <img
                                                    src={customer.image}
                                                    alt={customer.name}
                                                    style={{ width: "50px", height: "50px", objectFit: "cover" }}
                                                />
                                            ) : (
                                                <p>No Image</p>
                                            )}
                                        </td>
                                        <td>
                                            <Link to={`/edit-customer/${customer.id}`} className="btn btn-warning">Edit</Link>
                                            <button onClick={() => deleteCustomer(customer.id)} className="btn btn-danger">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <ToastContainer />
            </div>
            <Footer />
        </div>
    );
};
export default ManageCustomers;