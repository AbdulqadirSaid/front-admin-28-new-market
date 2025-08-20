import React, { useState } => {
    // ... (imports and other state)

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setLoading(true);

        if (formData.password !== formData.confirmPassword) {
            setError('Neno la siri na uthibitisho wake haulingani.');
            setLoading(false);
            return;
        }

        try {
            // Badilisha mstari huu:
            // const { confirmPassword, ...dataToSubmit } = formData;
            // const response = await axios.post(REGISTER_API_URL, dataToSubmit);

            // Kuwa huu:
            const { confirmPassword, ...restOfFormData } = formData; // Chukua confirmPassword na salio la data
            const response = await axios.post(REGISTER_API_URL, restOfFormData); // Tumia salio la data moja kwa moja

            setSuccessMessage('Usajili umefanikiwa! Tafadhali ingia.');
            setTimeout(() => {
                navigate('/');
            }, 2000);

        } catch (err) {
            console.error('Registration error:', err);
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError('Usajili umeshindwa. Jaribu tena.');
            }
        } finally {
            setLoading(false);
        }
    };

    // ... (rest of the component)
};

export default RegisterForm;